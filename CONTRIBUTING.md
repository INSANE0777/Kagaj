# Contributing to Kagaj

Thanks for your interest in contributing!

## How to Contribute

### 1. Add a New Skill

Create a new directory with a `SKILL.md` file:

```markdown
---
name: your-skill-name
metadata:
  last_updated: YYYY-MM-DD
includes:
  - data/**
description: |
  Description in Nepali and English.
---

# Skill Title

[Content following the same structure as existing skills]
```

### 2. Update Tax Rates

Edit `data/tax-rates.json` with the latest rates from the Finance Act. Update the `last_updated` field.

### 3. Add Eval Scenarios

Add scenarios to `evals/evals.json` under the relevant skill:

```json
{
  "id": "scenario-name",
  "prompt": "User question",
  "criteria": ["criterion 1", "criterion 2"],
  "expected": "Expected correct answer"
}
```

### 4. Fix Bugs or Improve Scripts

Run tests before submitting:
```bash
node scripts/test-calc.js
```

## Style Guide

- **Skills**: Write in Nepali with English technical terms. Use the same structure as existing skills.
- **Data**: Include `source`, `legal_reference`, and `last_updated` fields.
- **Scripts**: Use BigInt for financial calculations (never floating point for money).
- **Templates**: Use `{{placeholder}}` syntax that maps to `company.json` fields.

## Legal References

When adding tax rules, always cite the legal source:
- Income Tax Act 2058 (आयकर ऐन, २०५८)
- VAT Act 2052 (मूल्य अभिवृद्धि कर ऐन, २०५२)
- NCA Act 2053 (नेपाल चार्टर्ड एकाउन्टेन्ट ऐन, २०५३)
- Finance Act (अर्थ ऐन) — annual updates

## Questions?

Open an issue on GitHub.
