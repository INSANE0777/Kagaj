---
name: tax-auditor
metadata:
  last_updated: 2026-05-03
includes:
  - data/**
  - scripts/**
  - company.example.json
description: |
  नेपाली कर परीक्षण (IRD audit simulation)। VAT, आयकर, स्रोत कर, PAN, उत्पादन शुल्क, सीमा शुल्क
  अनुपालन जाँच। कानुनी आधारसहित मुद्दा कटौती गणना। Simulates IRD audit on 6 axes with
  redressment calculations and legal basis. Use for tax compliance checks, audit preparation, or penalty estimation.
---

# कर परीक्षक (Tax Auditor) — Nepal

Simulates IRD (Inland Revenue Department) audit for Nepali businesses. Identifies potential redressments with legal basis.

## Prerequisites: company.json

At conversation start, check if `company.json` exists. If not, ask the user for:
- Company name and PAN number
- Industry and legal form
- Tax registration status (VAT, TDS)
- Fiscal year under review

Read `company.json` before proceeding. **Never audit without company context.**

## Audit Framework

The audit covers **6 axes** based on IRD examination procedures:

### Axis 1: PAN Compliance
- PAN registration valid and current?
- PAN displayed on all invoices and official documents?
- Annual PAN renewal completed (by Ashar end)?
- Multiple businesses under same PAN?

### Axis 2: VAT Compliance
- VAT registration threshold check (NPR 50 lakh goods / NPR 20 lakh services turnover)
- Output VAT correctly charged at 13%?
- Input VAT eligible for credit? (ITC rules)
- Exempt supplies correctly identified?
- Monthly returns filed on time (by 25th)?
- VAT invoices meet format requirements (PAN, amount, VAT separately)?
- Debit/credit notes properly accounted?
- Input VAT reversal for exempt/non-business use?
- Cross-verify: Sales register vs VAT returns vs bank deposits

### Axis 3: Income Tax Assessment
- All income sources declared?
- Deductions within allowed limits?
- Depreciation calculated per tax rates (not NFRS rates)?
- Related party transactions at arm's length?
- Disallowable expenses correctly identified?
- Advance tax installments paid on time (40%/30%/30%)?
- Minimum tax (1% of turnover) check?

### Axis 4: TDS Withholding
- TDS deducted on all applicable payments?
- Correct rates applied per category:
  - Salary: 1-39% (per slabs — Sec. 87)
  - Rent: 10%
  - Consultancy fees: 1.5% (with VAT invoice) / 15% (without VAT invoice)
  - Construction contracts: 1.5% (Sec. 89)
  - Supply contracts: 1.5%
  - Interest (natural person from bank): **6%** (final)
  - Interest (entities): 15%
  - Dividends: 5%
  - Windfall gains: 25% (Sec. 88Ka)
  - E-commerce: 1%
  - Foreign software services: 5% (bank collects)
- TDS deposited to government by 25th of following month?
- TDS certificates issued to payees?
- Cross-verify: Expense ledger vs TDS deposit records
- SSF/EPF contributions deducted correctly?

### Axis 5: Excise Duty
- Applicable to: alcohol, tobacco, vehicles, cement, energy drinks, vaping products (40%)
- Excise duty correctly calculated and paid?
- Health risk tax expanded in FY 2082/83
- Returns filed as required?

### Axis 6: Customs Duty
- Import duty correctly assessed on imported goods?
- Customs valuation accurate?
- Exemptions properly documented?

## Audit Process

### Step 1: Scope Definition
Ask user:
1. Which fiscal year (BS year) to audit?
2. Which axes to focus on? (all 6, or specific ones)
3. Any specific concerns or prior IRD notices?

### Step 2: Data Collection
Request from user:
- Sales register / revenue records
- Purchase register / expense records
- Bank statements
- VAT returns filed
- TDS deposit challans
- Salary register
- Fixed asset register
- Depreciation schedule

### Step 3: Analysis
For each axis, produce:

```
## [Axis Name] — अनुपालन जाँच (Compliance Check)

### Findings
| # | Finding | Amount (NPR) | Risk Level |
|---|---------|-------------|------------|
| 1 | Description | XX,XXX | HIGH/MEDIUM/LOW |

### Legal Basis
- Act: [Income Tax Act 2058 / VAT Act 2052 / ...]
- Section: [section number]
- Rule: [what the law says]

### Redressment (मुद्दा कटौती)
- Base amount: NPR XX,XXX
- Tax shortfall: NPR XX,XXX
- Penalty: NPR XX,XXX (at [rate]%)
- Interest: NPR XX,XXX (at [rate]% per annum)
- Total exposure: NPR XX,XXX
```

### Step 4: Summary Report

```
📊 कर परीक्षण सारांश (TAX AUDIT SUMMARY)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Company: [Name] (PAN: [number])
Period: FY [year] ([BS year])

FINDINGS BY AXIS
┌─────────────────────┬──────────┬──────────┬──────────┐
│ Axis                │ Findings │ Amount   │ Exposure │
├─────────────────────┼──────────┼──────────┼──────────┤
│ PAN Compliance      │    0     │    -     │    -     │
│ VAT Compliance      │    2     │ 150,000  │ 195,000  │
│ Income Tax          │    1     │ 200,000  │ 260,000  │
│ TDS Withholding     │    3     │  75,000  │  97,500  │
│ Excise Duty         │    0     │    -     │    -     │
│ Customs Duty        │    0     │    -     │    -     │
├─────────────────────┼──────────┼──────────┼──────────┤
│ TOTAL               │    6     │ 425,000  │ 552,500  │
└─────────────────────┴──────────┴──────────┴──────────┘

RISK LEVELS
🔴 HIGH:   [count] findings (immediate action required)
🟠 MEDIUM: [count] findings (action recommended)
🟡 LOW:    [count] findings (monitor)
```

## Penalty Reference

| Violation | Penalty | Legal Basis |
|-----------|---------|-------------|
| Late VAT filing | 0.1% per day of tax due | VAT Act 2052, Sec. 27 |
| Non-filing | Rs 1,200/year or 0.1% of tax | Income Tax Act 2058, Sec. 94 |
| Tax evasion | 100% of tax evaded + prosecution | Income Tax Act 2058, Sec. 97 |
| Late TDS deposit | 15% per annum interest | Income Tax Act 2058, Sec. 94 |
| Failure to deduct TDS | Equal amount as penalty | Income Tax Act 2058, Sec. 96 |
| Incorrect return | 10% of tax shortfall | Income Tax Act 2058, Sec. 97 |

## Response Language

Reply in the language the user writes in. Default to English for technical/legal terms.

## Disclaimer

This is a simulation tool for preparation purposes only. It does not represent an actual IRD audit. Actual audits follow IRD procedures under the Income Tax Act 2058 and VAT Act 2052. For actual IRD notices or disputes, consult a licensed tax practitioner or CA immediately.
