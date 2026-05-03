#!/usr/bin/env python3
"""
Generate HTML review page from eval results.

Usage:
    python evals/generate_review.py evals-workspace/iteration-YYYYMMDD_HHMMSS/
"""

import json
import sys
from pathlib import Path


def generate_html(results_dir):
    results_dir = Path(results_dir)
    results_file = results_dir / "results.json"
    if not results_file.exists():
        print(f"Error: {results_file} not found")
        sys.exit(1)

    data = json.loads(results_file.read_text(encoding="utf-8"))
    iteration = data["iteration"]
    results = data["results"]

    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Kagaj Evals — {iteration}</title>
<style>
body {{ font-family: -apple-system, sans-serif; max-width: 1000px; margin: 0 auto; padding: 20px; }}
h1 {{ border-bottom: 2px solid #333; padding-bottom: 10px; }}
table {{ width: 100%; border-collapse: collapse; margin: 20px 0; }}
th, td {{ border: 1px solid #ddd; padding: 8px 12px; text-align: left; }}
th {{ background: #f5f5f5; }}
.score {{ font-weight: bold; font-size: 1.1em; }}
.good {{ color: #2e7d32; }}
.ok {{ color: #f57f17; }}
.bad {{ color: #c62828; }}
.delta {{ font-weight: bold; }}
.skill-section {{ margin: 30px 0; padding: 15px; border: 1px solid #e0e0e0; border-radius: 8px; }}
.scenario {{ margin: 15px 0; padding: 10px; background: #fafafa; border-radius: 4px; }}
.response {{ font-size: 0.85em; color: #666; max-height: 150px; overflow-y: auto; white-space: pre-wrap; }}
</style>
</head>
<body>
<h1>Kagaj Skill Evaluations — {iteration}</h1>
<p>Model: {data.get('model', 'N/A')} | Grading: {data.get('grading_model', 'N/A')}</p>

<h2>Summary</h2>
<table>
<tr><th>Skill</th><th>With Skill</th><th>Without Skill</th><th>Delta</th></tr>
"""

    total_with = 0
    total_without = 0
    for skill, sd in results.items():
        score_class = lambda s: "good" if s >= 80 else ("ok" if s >= 60 else "bad")
        html += f"""<tr>
<td>{skill}</td>
<td class="score {score_class(sd['with_avg'])}">{sd['with_avg']}%</td>
<td class="score {score_class(sd['without_avg'])}">{sd['without_avg']}%</td>
<td class="delta" style="color: {'#2e7d32' if sd['delta'] > 0 else '#c62828'}">{sd['delta']:+.1f}%</td>
</tr>"""
        total_with += sd["with_avg"]
        total_without += sd["without_avg"]

    n = len(results)
    if n:
        html += f"""<tr style="font-weight:bold; background:#f0f0f0">
<td>Aggregate</td>
<td>{total_with/n:.1f}%</td>
<td>{total_without/n:.1f}%</td>
<td>{(total_with/n - total_without/n):+.1f}%</td>
</tr>"""

    html += "</table>"

    # Detailed results per skill
    for skill, sd in results.items():
        html += f'<div class="skill-section"><h2>{skill}</h2>'
        html += "<h3>With Skill</h3><table><tr><th>Scenario</th><th>Score</th><th>Notes</th></tr>"
        for r in sd["with_skill"]:
            html += f'<tr><td>{r["scenario_id"]}</td><td>{r["score"]}</td><td>{r.get("notes","")}</td></tr>'
        html += "</table>"
        html += "<h3>Without Skill</h3><table><tr><th>Scenario</th><th>Score</th><th>Notes</th></tr>"
        for r in sd["without_skill"]:
            html += f'<tr><td>{r["scenario_id"]}</td><td>{r["score"]}</td><td>{r.get("notes","")}</td></tr>'
        html += "</table></div>"

    html += "</body></html>"

    out_file = results_dir / "review.html"
    out_file.write_text(html, encoding="utf-8")
    print(f"Generated: {out_file}")
    return out_file


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python evals/generate_review.py <iteration-dir>")
        sys.exit(1)
    generate_html(sys.argv[1])
