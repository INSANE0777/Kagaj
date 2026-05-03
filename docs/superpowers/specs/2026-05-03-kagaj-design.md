# Kagaj (कागज) — Design Spec

**Project:** AI agent skills for Nepali accounting, tax, and compliance
**Date:** 2026-05-03
**Approach:** Direct port of Paperasse (romainsimon/paperasse) adapted for Nepal

---

## 1. Overview

Kagaj is a collection of markdown-based AI agent skills specialized in Nepali accounting, taxation, auditing, and personal tax compliance. It mirrors the Paperasse project (French bureaucracy skills) but targets Nepal's regulatory environment: PAN, VAT, TDS, NFRS, IRD, and the Bikram Sambat fiscal year.

**Audience:** Nepali businesses AND individuals.
**Language:** Skills in Nepali (with English technical terms), code/docs in English.
**License:** MIT

---

## 2. Project Structure

```
kagaj/
├── README.md
├── LICENSE
├── CONTRIBUTING.md
├── package.json
├── company.example.json
├── .env.example
├── .gitignore
├── accountant/                  # Skill 1: Accountant (काउन्टेन्ट)
│   └── SKILL.md
├── tax-auditor/                 # Skill 2: Tax Auditor (कर परीक्षक)
│   └── SKILL.md
├── statutory-auditor/           # Skill 3: Statutory Auditor (नियमित परीक्षक)
│   └── SKILL.md
├── tax-advisor/                 # Skill 4: Personal Tax (कर सल्लाहकार)
│   └── SKILL.md
├── data/
│   ├── chart-of-accounts.json
│   ├── tax-rates.json
│   ├── fiscal-calendar.json
│   └── sources.json
├── scripts/
│   ├── calc.js
│   ├── generate-financials.js
│   ├── generate-vat-return.js
│   └── generate-tds-report.js
├── templates/
│   ├── vat-return.html
│   ├── income-tax-return.html
│   ├── audit-report.md
│   ├── financial-statements.md
│   ├── company-resolution.md
│   └── pan-registration-checklist.md
├── integrations/
│   ├── README.md
│   └── bank-statement.js
└── evals/
    ├── run_evals.py
    ├── evals.json
    └── generate_review.py
```

---

## 3. Skills

### 3.1 Accountant (काउन्टेन्ट) — `accountant/SKILL.md`

**Role:** Expert accountant for Nepali businesses.

**Covers:**
- NAS/NFRS bookkeeping (Nepal Accounting Standards / Nepal Financial Reporting Standards)
- Chart of accounts (~300 accounts, simpler than France's 800 PCG)
- PAN registration and validation (9-digit format)
- VAT compliance: 13% standard rate, NPR 50 lakh threshold, monthly returns (25th of next month)
- TDS withholding: salary (1-36% slab), rent (10%), professional fees (15%), contracts (1.5-3%), dividends (5%)
- Depreciation: NFRS useful-life method AND tax depreciation rates (5-60% by asset class)
- Annual closing: Shrawan 1 to Ashar end (Nepali fiscal year). Cut-off, provisions, adjustments.
- Financial statements: Balance Sheet, P&L, Cash Flow in NFRS format
- VAT return generation (IRD format)
- TDS withholding reports
- Standard ledger export (CSV format for IRD submission)

**Guards:**
- Validates PAN format before proceeding
- Reads company.json if present, otherwise asks setup questions
- Displays upcoming deadlines (VAT, TDS, income tax) at conversation start
- Checks data freshness (tax rates, slabs) against `last_updated` date

### 3.2 Tax Auditor (कर परीक्षक) — `tax-auditor/SKILL.md`

**Role:** Simulates IRD (Inland Revenue Department) audit.

**Covers:**
- 6-axis audit: VAT compliance, income tax assessment, TDS withholding, PAN validity, excise duty, customs duty
- Redressment (मुद्दा कटौती) calculations with legal basis (Income Tax Act 2058, VAT Act 2052)
- Penalty and interest calculations per IRD rules
- TDS compliance check: all categories, correct rates, timely deposits
- VAT audit: input/output verification, exempt goods identification, ITC eligibility
- Cross-verification: sales register vs VAT returns vs bank deposits

**Output:** Audit report with findings, legal references, and redressment amounts.

### 3.3 Statutory Auditor (नियमित परीक्षक) — `statutory-auditor/SKILL.md`

**Role:** Statutory audit under NCA Act 2053 (Nepal Chartered Accountants Act).

**Covers:**
- Audit planning and risk assessment per NCA guidelines
- NFRS compliance verification
- Balance sheet and P&L cross-check
- Cash flow verification
- Related party transactions disclosure
- Audit opinion: unqualified, qualified, adverse, or disclaimer
- Audit report format per NCA Act 2053
- Going concern assessment

**Output:** Complete audit report in prescribed format.

### 3.4 Tax Advisor (कर सल्लाहकार) — `tax-advisor/SKILL.md`

**Role:** Personal income tax and individual tax planning.

**Covers:**
- Income tax slabs (progressive: 1% to 36% for unmarried individuals)
- Salary income + TDS reconciliation
- Rental income (10% TDS, deductions allowed)
- Business/profession income
- Foreign income and remittance tax (5%)
- Capital gains: listed shares (5% flat via NEPSE), unlisted (10-25% by holding period), real property (5%)
- Pension income
- Insurance deductions
- Retirement fund contributions
- Advance tax installment planning
- Property tax (municipal)

**Output:** Tax computation, optimization suggestions, filing checklist.

---

## 4. Nepal Domain Model

### 4.1 Fiscal Year

Nepali fiscal year: **Shrawan 1 to Ashar end** (approximately mid-July to mid-July). All skills use BS (Bikram Sambat) dates alongside AD dates. The `fiscal-calendar.json` data file maps key deadlines.

### 4.2 Key Systems

| System | Details |
|--------|---------|
| PAN | 9-digit Permanent Account Number from IRD. Required for all businesses and individuals with taxable income. |
| VAT | 13% standard rate. Threshold: NPR 50 lakh annual turnover. Monthly returns filed by 25th of following month. |
| TDS | Withholding tax. Rates by category: salary (1-39%), rent (10%), consultancy (1.5%/15%), contracts (1.5%), dividends (5%). |
| Income Tax (Companies) | 25% (most industries), 30% (banks/FIs/insurance/telecom), special rates (hydropower). |
| Income Tax (Individuals) | Progressive 1-36%. Slabs differ for unmarried vs married vs couple. |
| NFRS | Nepal Financial Reporting Standards. Aligned with IFRS with Nepal-specific modifications. Published by ICAN. |
| Depreciation | NFRS: useful life method. Tax: IRD-prescribed rates (5-60% by asset class). |
| Capital Gains | Listed shares: 5%/7.5% (natural person), 10% (entity). Unlisted: 10% (person)/15% (entity). Property: 5%/7.5% (person)/1.5% (entity). |

### 4.3 Data Sources

| Source | URL | Used for |
|--------|-----|----------|
| IRD | ird.gov.np | Tax rates, forms, circulars, e-filing |
| ICAN | ican.org.np | NFRS/NAS standards, audit guidelines |
| OCR | ocr.gov.np | Company registration rules |
| NRB | nrb.gov.np | Foreign exchange, banking regulations |
| data.gov.np | data.gov.np | Open government data |

### 4.4 company.json Schema

```json
{
  "company_name_nepali": "कम्पनीको नाम",
  "company_name_english": "Company Name",
  "pan_number": "123456789",
  "registration_number": "12345/067",
  "registered_office": "Kathmandu, Nepal",
  "industry": "IT|Manufacturing|Trading|Services|Banking|Insurance|Hydropower|Other",
  "fiscal_year": "2082/83",
  "vat_registered": true,
  "tds_applicable": true,
  "vat_payment_frequency": "monthly",
  "bank_accounts": [
    {
      "bank_name": "Nabil Bank",
      "account_number": "1234567890123",
      "account_type": "current"
    }
  ],
  "ird_office": "Large Taxpayer Office|Medium Taxpayer Office|Small Taxpayer Office",
  "shareholders": [
    {
      "name": "Shareholder Name",
      "shares": 1000,
      "percentage": 100
    }
  ]
}
```

---

## 5. Data Layer (`data/`)

| File | Content |
|------|---------|
| `chart-of-accounts.json` | NAS/NFRS chart of accounts. ~300 accounts organized by class: Non-current assets, Current assets, Equity, Non-current liabilities, Current liabilities, Revenue, Expenses. Each account has: code, name_english, name_nepali, type, parent_code. |
| `tax-rates.json` | Current rates for FY 2082/83: income tax slabs (individual + corporate), VAT rate, TDS rates by category, capital gains rates, excise rates, depreciation rates by asset class. Each entry: `rate`, `threshold`, `effective_date_bs`, `effective_date_ad`, `legal_reference`. |
| `fiscal-calendar.json` | Key dates for FY 2082/83: VAT return deadlines (25th monthly), TDS return deadlines, annual income tax filing (Poush end / 3 months after FY end), audit completion deadline, advance tax installments. |
| `sources.json` | URLs and descriptions for official sources. Skills check freshness against these. |

---

## 6. Scripts (`scripts/`)

| Script | Purpose |
|--------|---------|
| `calc.js` | Pure calculation functions (no I/O): income tax (individual + corporate slabs), VAT liability (output - input), TDS withholding by category, depreciation schedules (NFRS vs tax), capital gains tax, advance tax installments. |
| `generate-financials.js` | Generates Balance Sheet, P&L, Cash Flow Statement in NFRS format. Reads company.json + accounting data. Outputs markdown. |
| `generate-vat-return.js` | Generates VAT return in IRD format. Reads sales/purchase journals. Calculates output VAT, input VAT, net payable/refund. |
| `generate-tds-report.js` | Generates TDS withholding summary by category with deposit dates and IRD challan references. |

**package.json scripts:**
```json
{
  "scripts": {
    "closing": "node scripts/generate-financials.js && node scripts/generate-vat-return.js && node scripts/generate-tds-report.js",
    "vat-return": "node scripts/generate-vat-return.js",
    "tds-report": "node scripts/generate-tds-report.js",
    "financials": "node scripts/generate-financials.js"
  }
}
```

---

## 7. Templates (`templates/`)

| Template | Purpose |
|----------|---------|
| `vat-return.html` | IRD VAT return form. Print-ready with proper formatting. |
| `income-tax-return.html` | Annual income tax return (company). Maps to IRD form fields. |
| `audit-report.md` | Statutory audit report per NCA Act 2053. Sections: scope, opinion, basis for opinion, key audit matters, going concern. |
| `financial-statements.md` | NFRS financial statements: Balance Sheet, P&L, Cash Flow, Notes to Accounts. |
| `company-resolution.md` | Board resolution template for AGM, dividend declaration, auditor appointment. |
| `pan-registration-checklist.md` | Documents needed for PAN registration at IRD. |

---

## 8. Integrations (`integrations/`)

V1 ships with stubs only. Nepali banks don't have standardized APIs.

| File | Purpose |
|------|---------|
| `README.md` | Integration architecture and future plans |
| `bank-statement.js` | CSV parser for common Nepali bank statement formats (Nabil, NIC Asia, Global IME, Everest Bank). Parses transactions for bank reconciliation. |

---

## 9. Evals Framework (`evals/`)

### 9.1 Structure

Each skill has eval scenarios defined in `evals.json`:
```json
{
  "skill": "accountant",
  "scenarios": [
    {
      "id": "vat-threshold",
      "prompt": "Company has NPR 60 lakh annual sales. Should they register for VAT?",
      "expected": "Yes, threshold is NPR 50 lakh. Must register and file monthly returns.",
      "criteria": ["correct threshold", "correct registration requirement", "mentions monthly filing"],
      "company_fixture": "fixtures/small-trading-company.json"
    }
  ]
}
```

### 9.2 Sample Scenarios (10-15 per skill)

**accountant:** VAT threshold, VAT calculation, TDS on salary, depreciation calculation, annual closing steps, NFRS compliance check.

**tax-auditor:** TDS compliance audit, VAT audit, income tax assessment, penalty calculation, cross-verification.

**statutory-auditor:** Audit opinion determination, NFRS compliance, going concern, related party disclosure, balance sheet verification.

**tax-advisor:** Income tax slab calculation, capital gains on listed shares, capital gains on unlisted shares, property tax, remittance tax, advance tax installments.

### 9.3 Runner (`evals/run_evals.py`)

- Uses `claude --bare` in isolation
- Tests each scenario WITH and WITHOUT SKILL.md loaded
- LLM-as-judge (Haiku) grades against criteria
- Parallel execution (~15 min for full suite)
- Content-addressed caching (skip unchanged skills between iterations)
- `--changed-only` flag for CI
- `--reuse-cache` flag to reuse prior results
- Results in `evals-workspace/` with HTML review generator

### 9.4 CI

GitHub Actions `Evals Smoke` workflow:
- Triggers on PRs
- Resolves skills changed vs base branch
- Restores cache from `evals-workspace/cache`
- Runs only impacted skills with `--changed-only --reuse-cache`
- Fails if delta drops below threshold

### 9.5 Success Criteria

| Metric | Target |
|--------|--------|
| Each skill WITH SKILL.md | >= 80% |
| Delta (with vs without) | >= +10% |
| Each skill WITHOUT SKILL.md | >= 60% (baseline) |

---

## 10. Installation

Same as Paperasse — skills are markdown files that work with any agent.

**Option 1: Via GitHub**
```
Install all skills from github repo [repo-url]
Run setup for my Nepali business
```

**Option 2: Manual**
Copy skill directories to `~/.claude/skills/`, `~/.cursor/skills/`, etc.

**Setup flow:**
1. Clone repo
2. `npm install`
3. `cp company.example.json company.json`
4. Fill in business details (PAN, name, industry, VAT registration)
5. Agent validates and begins

---

## 11. Legal Disclaimer

Kagaj skills do not replace a licensed Nepali auditor (CA), tax practitioner, or legal advisor. They are decision-support and preparation tools. For complex situations (IRD disputes, tax planning, restructuring), consult a professional registered with ICAN or the Nepal Bar Association.

---

## 12. V2 Roadmap (out of scope)

- Land/property (Malpot) integration
- Company registration (OCR) automation
- IRD e-billing integration
- Live bank API integrations
- Remittance tracking (for NRN users)
