#!/usr/bin/env python3
"""
Kagaj Skill Evaluator

Runs skill evaluation scenarios with and without SKILL.md loaded,
then grades with an LLM-as-judge to measure the delta.

Usage:
    uv run --project evals python evals/run_evals.py
    uv run --project evals python evals/run_evals.py --skill accountant
    uv run --project evals python evals/run_evals.py --reuse-cache
    uv run --project evals python evals/run_evals.py --changed-only --reuse-cache
"""

import argparse
import hashlib
import json
import os
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EVALS_DIR = ROOT / "evals"
WORKSPACE = ROOT / "evals-workspace"
CACHE_DIR = WORKSPACE / "cache"


def load_evals():
    return json.loads((EVALS_DIR / "evals.json").read_text(encoding="utf-8"))


def skill_hash(skill_dir):
    """Content-addressed hash of a skill directory."""
    h = hashlib.sha256()
    for f in sorted(skill_dir.rglob("*")):
        if f.is_file():
            h.update(f.read_bytes())
    return h.hexdigest()[:16]


def run_claude(prompt, skill_md=None):
    """Run claude CLI with a prompt, optionally loading a SKILL.md."""
    full_prompt = prompt
    if skill_md:
        full_prompt = f"Use the following skill:\n\n{skill_md}\n\n---\n\n{prompt}"

    try:
        result = subprocess.run(
            ["claude", "--bare", "-p", full_prompt],
            capture_output=True,
            text=True,
            timeout=120,
            cwd=str(ROOT),
        )
        return result.stdout.strip()
    except subprocess.TimeoutExpired:
        return "[TIMEOUT]"
    except FileNotFoundError:
        return "[ERROR: claude CLI not found]"


def grade_response(response, criteria, expected):
    """Use LLM-as-judge to grade a response against criteria."""
    grading_prompt = f"""Grade this response on a scale of 0-100.

EXPECTED ANSWER:
{expected}

GRADING CRITERIA (check each one):
{json.dumps(criteria, indent=2)}

RESPONSE TO GRADE:
{response}

Return ONLY a JSON object: {{"score": <number 0-100>, "criteria_met": [<bool>, ...], "notes": "<brief explanation>"}}"""

    try:
        result = subprocess.run(
            ["claude", "--bare", "-p", grading_prompt],
            capture_output=True,
            text=True,
            timeout=60,
            cwd=str(ROOT),
        )
        # Extract JSON from response
        text = result.stdout.strip()
        start = text.find("{")
        end = text.rfind("}") + 1
        if start >= 0 and end > start:
            return json.loads(text[start:end])
    except Exception as e:
        return {"score": 0, "criteria_met": [], "notes": f"Grading error: {e}"}

    return {"score": 0, "criteria_met": [], "notes": "Could not parse grading response"}


def eval_scenario(scenario, skill_md=None, iteration_id=None, skill_name=None):
    """Evaluate a single scenario."""
    # Check cache
    cache_key = f"{skill_name}:{scenario['id']}:{'with' if skill_md else 'without'}"
    cached = None

    if iteration_id and CACHE_DIR.exists():
        cache_file = CACHE_DIR / f"{cache_key.replace(':', '_')}.json"
        if cache_file.exists():
            cached = json.loads(cache_file.read_text(encoding="utf-8"))
            skill_dir = ROOT / (skill_name or "")
            if cached.get("skill_hash") == skill_hash(skill_dir):
                return cached

    response = run_claude(scenario["prompt"], skill_md)
    grading = grade_response(response, scenario["criteria"], scenario.get("expected", ""))

    result = {
        "scenario_id": scenario["id"],
        "score": grading["score"],
        "criteria_met": grading.get("criteria_met", []),
        "notes": grading.get("notes", ""),
        "response_preview": response[:500],
        "skill_hash": skill_hash(ROOT / skill_name) if skill_name else None,
    }

    # Save to cache
    if iteration_id:
        CACHE_DIR.mkdir(parents=True, exist_ok=True)
        cache_file = CACHE_DIR / f"{cache_key.replace(':', '_')}.json"
        cache_file.write_text(json.dumps(result, indent=2), encoding="utf-8")

    return result


def eval_skill(skill_name, scenarios, skill_md=None, iteration_id=None):
    """Evaluate all scenarios for a skill."""
    results = []
    for scenario in scenarios:
        print(f"    Evaluating: {scenario['id']}...")
        result = eval_scenario(scenario, skill_md, iteration_id, skill_name)
        results.append(result)
        print(f"      Score: {result['score']}")
    return results


def get_changed_skills():
    """Get skills changed compared to base branch."""
    try:
        result = subprocess.run(
            ["git", "diff", "--name-only", "origin/main...HEAD"],
            capture_output=True, text=True, cwd=str(ROOT),
        )
        changed_files = result.stdout.strip().split("\n")
        skill_dirs = set()
        for f in changed_files:
            parts = f.split("/")
            if parts[0] in ("accountant", "tax-auditor", "statutory-auditor", "tax-advisor"):
                skill_dirs.add(parts[0])
        return list(skill_dirs)
    except Exception:
        return []


def main():
    parser = argparse.ArgumentParser(description="Kagaj Skill Evaluator")
    parser.add_argument("--skill", help="Evaluate only this skill")
    parser.add_argument("--reuse-cache", action="store_true", help="Reuse cached results")
    parser.add_argument("--changed-only", action="store_true", help="Only eval changed skills")
    args = parser.parse_args()

    evals = load_evals()
    iteration_id = time.strftime("%Y%m%d_%H%M%S")
    iter_dir = WORKSPACE / f"iteration-{iteration_id}"
    iter_dir.mkdir(parents=True, exist_ok=True)

    # Determine which skills to evaluate
    skills_to_eval = list(evals["skills"].keys())
    if args.skill:
        skills_to_eval = [args.skill]
    elif args.changed_only:
        changed = get_changed_skills()
        if changed:
            skills_to_eval = changed
            print(f"Changed skills: {', '.join(changed)}")
        else:
            print("No changed skills detected, running all.")
    print(f"Evaluating: {', '.join(skills_to_eval)}")

    all_results = {}

    for skill_name in skills_to_eval:
        skill_config = evals["skills"][skill_name]
        scenarios = skill_config["scenarios"]
        skill_dir = ROOT / skill_config["directory"]
        skill_md = (skill_dir / "SKILL.md").read_text(encoding="utf-8") if skill_dir.exists() else None

        print(f"\n{'='*60}")
        print(f"Skill: {skill_name} ({len(scenarios)} scenarios)")
        print(f"{'='*60}")

        print(f"  Running WITH skill...")
        with_results = eval_skill(skill_name, scenarios, skill_md, iteration_id)

        print(f"  Running WITHOUT skill...")
        without_results = eval_skill(skill_name, scenarios, None, iteration_id)

        with_avg = sum(r["score"] for r in with_results) / len(with_results) if with_results else 0
        without_avg = sum(r["score"] for r in without_results) / len(without_results) if without_results else 0
        delta = with_avg - without_avg

        all_results[skill_name] = {
            "with_skill": with_results,
            "without_skill": without_results,
            "with_avg": round(with_avg, 1),
            "without_avg": round(without_avg, 1),
            "delta": round(delta, 1),
        }

        print(f"\n  WITH skill:    {with_avg:.1f}%")
        print(f"  WITHOUT skill: {without_avg:.1f}%")
        print(f"  DELTA:         {delta:+.1f}%")

    # Save results
    results_file = iter_dir / "results.json"
    results_file.write_text(json.dumps({
        "iteration": iteration_id,
        "model": evals["model"],
        "grading_model": evals["grading_model"],
        "results": all_results,
    }, indent=2), encoding="utf-8")

    # Print summary table
    print(f"\n{'='*70}")
    print(f"RESULTS SUMMARY — Iteration {iteration_id}")
    print(f"{'='*70}")
    print(f"{'Skill':<25} {'With':>8} {'Without':>8} {'Delta':>8}")
    print(f"{'-'*25} {'-'*8} {'-'*8} {'-'*8}")
    aggregate_with = 0
    aggregate_without = 0
    count = 0
    for skill, data in all_results.items():
        print(f"{skill:<25} {data['with_avg']:>7.1f}% {data['without_avg']:>7.1f}% {data['delta']:>+7.1f}%")
        aggregate_with += data["with_avg"]
        aggregate_without += data["without_avg"]
        count += 1
    if count:
        avg_with = aggregate_with / count
        avg_without = aggregate_without / count
        print(f"{'-'*25} {'-'*8} {'-'*8} {'-'*8}")
        print(f"{'Aggregate':<25} {avg_with:>7.1f}% {avg_without:>7.1f}% {avg_with - avg_without:>+7.1f}%")

    print(f"\nResults saved to: {results_file}")
    print(f"Run: python evals/generate_review.py {iter_dir}")


if __name__ == "__main__":
    main()
