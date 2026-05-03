#!/usr/bin/env python3
"""
Aggregate Benchmark Results for Kagaj Evals

Aggregates evaluation results across all skills, generates a summary table,
and detects regressions against baseline scores.

Usage:
    python evals/aggregate_benchmark.py
    python evals/aggregate_benchmark.py --results-dir evals/results
    python evals/aggregate_benchmark.py --compare-baseline
"""

import json
import os
import sys
from datetime import datetime
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
EVALS_DIR = ROOT / "evals"
RESULTS_DIR = EVALS_DIR / "results"
CONFIG_FILE = EVALS_DIR / "config.yaml"
GRADING_FILE = EVALS_DIR / "grading.json"


def load_json(filepath: Path) -> dict:
    """Load a JSON file."""
    with open(filepath, "r", encoding="utf-8") as f:
        return json.load(f)


def load_latest_results(results_dir: Path) -> dict[str, dict]:
    """Load the latest result file for each skill."""
    results = {}
    if not results_dir.exists():
        print(f"Results directory not found: {results_dir}")
        return results

    for json_file in sorted(results_dir.glob("*.json"), reverse=True):
        if json_file.name == "summary.json":
            continue
        try:
            data = load_json(json_file)
            skill_name = data.get("skill") or json_file.stem.split("_")[0]
            if skill_name not in results:
                results[skill_name] = data
        except (json.JSONDecodeError, KeyError):
            continue

    return results


def calculate_skill_score(skill_result: dict) -> dict:
    """Calculate aggregate score for a skill from its evaluation results."""
    scores = skill_result.get("scores", [])
    if not scores:
        return {
            "skill": skill_result.get("skill", "unknown"),
            "score": 0,
            "total_tests": 0,
            "passed": 0,
            "failed": 0,
            "categories": {},
        }

    total_tests = len(scores)
    individual_scores = [s.get("overall", 0) for s in scores]
    avg_score = sum(individual_scores) / total_tests if total_tests > 0 else 0

    # Category breakdown
    categories: dict[str, list[float]] = {}
    for score_entry in scores:
        cat = score_entry.get("category", "general")
        if cat not in categories:
            categories[cat] = []
        categories[cat].append(score_entry.get("overall", 0))

    category_scores = {
        cat: {"score": sum(vals) / len(vals), "count": len(vals)}
        for cat, vals in categories.items()
    }

    passed = sum(1 for s in individual_scores if s >= 80)
    failed = total_tests - passed

    return {
        "skill": skill_result.get("skill", "unknown"),
        "score": round(avg_score, 1),
        "total_tests": total_tests,
        "passed": passed,
        "failed": failed,
        "pass_rate": round(passed / total_tests * 100, 1) if total_tests > 0 else 0,
        "min_score": round(min(individual_scores), 1) if individual_scores else 0,
        "max_score": round(max(individual_scores), 1) if individual_scores else 0,
        "categories": category_scores,
    }


def detect_regressions(skill_scores: list[dict], baselines: dict) -> list[dict]:
    """Detect regressions by comparing current scores to baselines."""
    regressions = []
    for skill in skill_scores:
        skill_name = skill["skill"]
        if skill_name in baselines:
            baseline = baselines[skill_name]
            delta = baseline - skill["score"]
            if delta > 10:  # delta_threshold from config
                regressions.append({
                    "skill": skill_name,
                    "baseline": baseline,
                    "current": skill["score"],
                    "delta": round(delta, 1),
                    "severity": "CRITICAL" if delta > 20 else "WARNING",
                })
    return regressions


def print_summary_table(skill_scores: list[dict], regressions: list[dict]) -> None:
    """Print a formatted summary table to stdout."""
    print("\n" + "=" * 80)
    print("  KAGAJ EVAL BENCHMARK SUMMARY")
    print(f"  Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 80)

    # Header
    print(f"\n  {'Skill':<20} {'Score':>6} {'Pass%':>6} {'Tests':>6} {'Pass':>5} {'Fail':>5} {'Status':>10}")
    print("  " + "-" * 70)

    total_pass = 0
    total_fail = 0
    all_scores = []

    for skill in sorted(skill_scores, key=lambda s: s["skill"]):
        status = "PASS"
        for reg in regressions:
            if reg["skill"] == skill["skill"]:
                status = f"REGRESS ({reg['delta']:+.1f})"
                break

        if skill["score"] < 80:
            status = "FAIL"

        marker = "  " if status in ("PASS",) else "* "
        print(
            f"  {marker}{skill['skill']:<18} {skill['score']:>6.1f} "
            f"{skill['pass_rate']:>5.1f}% {skill['total_tests']:>6} "
            f"{skill['passed']:>5} {skill['failed']:>5} {status:>10}"
        )

        total_pass += skill["passed"]
        total_fail += skill["failed"]
        all_scores.append(skill["score"])

    # Summary row
    print("  " + "-" * 70)
    overall_avg = sum(all_scores) / len(all_scores) if all_scores else 0
    overall_pass_rate = (
        total_pass / (total_pass + total_fail) * 100
        if (total_pass + total_fail) > 0
        else 0
    )
    print(
        f"  {'OVERALL':<20} {overall_avg:>6.1f} {overall_pass_rate:>5.1f}% "
        f"{total_pass + total_fail:>6} {total_pass:>5} {total_fail:>5}"
    )

    # Category details
    print("\n  Category Breakdown:")
    print("  " + "-" * 70)
    for skill in sorted(skill_scores, key=lambda s: s["skill"]):
        if skill["categories"]:
            print(f"\n  {skill['skill']}:")
            for cat, cat_data in sorted(skill["categories"].items()):
                score = cat_data["score"]
                count = cat_data["count"]
                marker = "[PASS]" if score >= 80 else "[FAIL]"
                print(f"    {marker} {cat:<25} {score:>6.1f} ({count} tests)")

    # Regressions
    if regressions:
        print("\n  REGRESSIONS DETECTED:")
        print("  " + "-" * 70)
        for reg in regressions:
            print(
                f"  [{reg['severity']}] {reg['skill']}: "
                f"baseline={reg['baseline']}, current={reg['current']}, "
                f"delta={reg['delta']}"
            )

    print()


def generate_summary_json(
    skill_scores: list[dict],
    regressions: list[dict],
) -> dict:
    """Generate the summary JSON structure."""
    overall_scores = [s["score"] for s in skill_scores]
    total_tests = sum(s["total_tests"] for s in skill_scores)
    total_pass = sum(s["passed"] for s in skill_scores)

    return {
        "generated_at": datetime.now().isoformat(),
        "project": "kagaj",
        "overall": {
            "average_score": round(
                sum(overall_scores) / len(overall_scores), 1
            )
            if overall_scores
            else 0,
            "total_tests": total_tests,
            "total_passed": total_pass,
            "total_failed": total_tests - total_pass,
            "pass_rate": round(total_pass / total_tests * 100, 1)
            if total_tests > 0
            else 0,
            "all_passed": all(s["score"] >= 80 for s in skill_scores),
            "regressions_detected": len(regressions) > 0,
        },
        "skills": skill_scores,
        "regressions": regressions,
    }


def main():
    args = sys.argv[1:]
    results_dir = RESULTS_DIR
    compare_baseline = "--compare-baseline" in args

    for i, arg in enumerate(args):
        if arg == "--results-dir" and i + 1 < len(args):
            results_dir = Path(args[i + 1])

    if "--help" in args or "-h" in args:
        print("Usage: python evals/aggregate_benchmark.py [options]")
        print("  --results-dir <dir>    Directory with eval result files")
        print("  --compare-baseline     Compare against baseline scores")
        print("  --help                 Show this help")
        sys.exit(0)

    # Load grading config for baselines
    baselines = {}
    if GRADING_FILE.exists():
        grading = load_json(GRADING_FILE)
        # Baselines are derived from pass_threshold as defaults
        for skill_name in grading.get("skills", {}):
            baselines[skill_name] = grading.get("global", {}).get("pass_threshold", 80)

    # Load config baselines if available
    try:
        import yaml

        if CONFIG_FILE.exists():
            with open(CONFIG_FILE, "r", encoding="utf-8") as f:
                config = yaml.safe_load(f)
            config_baselines = config.get("scoring", {}).get("baselines", {})
            if config_baselines:
                baselines.update(config_baselines)
    except ImportError:
        pass  # yaml not installed, use grading.json baselines only

    # Load results
    results = load_latest_results(results_dir)
    if not results:
        print("No evaluation results found.")
        print(f"Run evaluations first: python evals/run_evals.py")
        print(f"Expected results in: {results_dir}")
        sys.exit(1)

    # Calculate scores
    skill_scores = []
    for skill_name, result_data in results.items():
        skill_scores.append(calculate_skill_score(result_data))

    # Detect regressions
    regressions = []
    if compare_baseline and baselines:
        regressions = detect_regressions(skill_scores, baselines)

    # Print summary
    print_summary_table(skill_scores, regressions)

    # Save summary
    summary = generate_summary_json(skill_scores, regressions)
    summary_path = results_dir / "summary.json"
    results_dir.mkdir(parents=True, exist_ok=True)
    with open(summary_path, "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)
    print(f"  Summary saved to: {summary_path}\n")

    # Exit code
    if regressions:
        print("  FAILED: Regressions detected.")
        sys.exit(1)
    if not summary["overall"]["all_passed"]:
        print("  FAILED: One or more skills below pass threshold.")
        sys.exit(1)
    print("  PASSED: All skills meet quality thresholds.")
    sys.exit(0)


if __name__ == "__main__":
    main()
