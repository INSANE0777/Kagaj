#!/usr/bin/env python3
"""
Data Freshness Checker for Kagaj Accounting System

Checks freshness of data/*.json files against last_updated field.
Warns if > 6 months old. Lists source URLs for manual update.

Usage:
    python scripts/update-data.py
    python scripts/update-data.py --verbose
    python scripts/update-data.py --check-only
"""

import json
import os
import sys
from datetime import datetime, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"

# Expected source URLs for each data file
SOURCE_URLS = {
    "tax-rates.json": {
        "url": "https://www.ird.gov.np",
        "description": "IRD Nepal — tax rates, slabs, and VAT rates",
        "update_frequency": "Annually (after Finance Act)",
    },
    "fiscal-calendar.json": {
        "url": "https://www.ird.gov.np/en/page/fiscal-year",
        "description": "Nepal fiscal year calendar and filing deadlines",
        "update_frequency": "Annually",
    },
    "chart-of-accounts.json": {
        "url": "https://www.ican.org.np",
        "description": "ICAN — standard chart of accounts for Nepal",
        "update_frequency": "As amended",
    },
    "mandatory-invoice-fields.json": {
        "url": "https://www.ird.gov.np",
        "description": "VAT Act 2052, Section 16 — mandatory invoice fields",
        "update_frequency": "As amended",
    },
    "invoice-template.json": {
        "url": None,
        "description": "Local template — no external source",
        "update_frequency": "As needed",
    },
    "sources.json": {
        "url": None,
        "description": "Internal reference — sources metadata",
        "update_frequency": "As needed",
    },
    "journal-entries.json": {
        "url": None,
        "description": "Example/sample journal entries",
        "update_frequency": "As needed",
    },
}


def load_json(filepath):
    """Load a JSON file and return its contents."""
    try:
        with open(filepath, "r", encoding="utf-8") as f:
            return json.load(f)
    except json.JSONDecodeError as e:
        return {"_error": f"Invalid JSON: {e}"}
    except Exception as e:
        return {"_error": str(e)}


def check_freshness(data, filepath):
    """Check if a data file has a last_updated field and whether it's stale."""
    result = {
        "file": filepath.name,
        "path": str(filepath),
        "has_last_updated": False,
        "last_updated": None,
        "age_days": None,
        "age_months": None,
        "is_stale": False,
        "warning": None,
    }

    if "_error" in data:
        result["warning"] = f"Cannot parse file: {data['_error']}"
        return result

    if not isinstance(data, dict):
        result["warning"] = "File is a list/array, not an object — no last_updated field"
        return result

    last_updated = data.get("last_updated") or data.get("lastUpdated") or data.get("updated")
    if not last_updated:
        result["warning"] = "No 'last_updated' field found in file"
        return result

    result["has_last_updated"] = True
    result["last_updated"] = last_updated

    try:
        update_date = datetime.strptime(last_updated, "%Y-%m-%d")
        now = datetime.now()
        delta = now - update_date
        result["age_days"] = delta.days
        result["age_months"] = delta.days / 30.44  # Average month length

        if delta.days > 180:  # 6 months
            result["is_stale"] = True
            result["warning"] = f"Data is {delta.days} days old (>{180} days / 6 months)"
    except ValueError:
        result["warning"] = f"Cannot parse date: '{last_updated}' (expected YYYY-MM-DD)"

    return result


def print_report(results, verbose=False):
    """Print the freshness report."""
    print("\n" + "=" * 70)
    print("  Kagaj Data Freshness Report")
    print(f"  Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 70)

    stale_count = 0
    warning_count = 0

    for result in results:
        filename = result["file"]
        source = SOURCE_URLS.get(filename, {})

        if result["is_stale"]:
            stale_count += 1
            status = "STALE"
        elif result["warning"]:
            warning_count += 1
            status = "WARN"
        else:
            status = "OK"

        print(f"\n  [{status}] {filename}")
        if result["has_last_updated"]:
            print(f"    Last updated: {result['last_updated']}")
            print(f"    Age: {result['age_days']} days ({result['age_months']:.1f} months)")

        if result["warning"]:
            print(f"    Warning: {result['warning']}")

        if result["is_stale"] or verbose:
            if source.get("url"):
                print(f"    Source: {source['url']}")
            if source.get("description"):
                print(f"    Description: {source['description']}")
            if source.get("update_frequency"):
                print(f"    Update frequency: {source['update_frequency']}")

    # Summary
    print("\n" + "-" * 70)
    print(f"  Total files: {len(results)}")
    print(f"  Stale (>6 months): {stale_count}")
    print(f"  Warnings: {warning_count}")
    print(f"  OK: {len(results) - stale_count - warning_count}")

    if stale_count > 0:
        print("\n  ACTION REQUIRED: Update the stale data files listed above.")
        print("  Visit the source URLs to download the latest data.")
    else:
        print("\n  All data files are fresh. No action required.")

    print()


def main():
    verbose = "--verbose" in sys.argv or "-v" in sys.argv
    check_only = "--check-only" in sys.argv

    if "--help" in sys.argv or "-h" in sys.argv:
        print("Usage: python scripts/update-data.py [--verbose] [--check-only]")
        print("  --verbose      Show source URLs for all files")
        print("  --check-only   Exit with code 1 if any stale files found")
        sys.exit(0)

    if not DATA_DIR.exists():
        print(f"Data directory not found: {DATA_DIR}")
        sys.exit(1)

    results = []
    for json_file in sorted(DATA_DIR.glob("*.json")):
        data = load_json(json_file)
        result = check_freshness(data, json_file)
        results.append(result)

    # Also check subdirectories
    for subdir in sorted(DATA_DIR.iterdir()):
        if subdir.is_dir():
            for json_file in sorted(subdir.glob("*.json")):
                data = load_json(json_file)
                result = check_freshness(data, json_file)
                result["file"] = f"{subdir.name}/{json_file.name}"
                results.append(result)

    print_report(results, verbose)

    if check_only:
        stale_count = sum(1 for r in results if r["is_stale"])
        sys.exit(1 if stale_count > 0 else 0)


if __name__ == "__main__":
    main()
