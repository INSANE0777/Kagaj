# Kagaj (कागज) — Agent Instructions

You are working with the Kagaj project — AI agent skills for Nepali accounting, tax, and compliance (FY 2082/83).

## What This Project Does

Kagaj provides 4 skills for Nepali financial work:
1. **Accountant** — Bookkeeping, VAT (13%), TDS, depreciation (WDV), annual closing, financial statements
2. **Tax Auditor** — IRD audit simulation on 6 axes with penalty calculations
3. **Statutory Auditor** — Audit under NCA Act 2053, NFRS compliance, audit opinion
4. **Tax Advisor** — Personal income tax (progressive 1-39%), capital gains, SSF/EPF

## How to Use

### For Calculations
Always use `scripts/calc.js` instead of mental math:
```bash
node scripts/calc.js income-tax --income 1200000 --status individual
node scripts/calc.js tds --amount 50000 --category rent
node scripts/calc.js ssf --basic-salary 35000
```

### For Document Processing
- **PDF files**: Use Read tool directly — extract transactions, categorize
- **CSV bank statements**: `node integrations/bank-statement.js <file>`
- **eSewa/Khalti**: `node integrations/digital-wallet.js <file>`

### For Reference Data
- Tax rates: `data/tax-rates.json`
- Chart of accounts: `data/chart-of-accounts.json`
- All banks/financial institutions: `data/nepal-financial-ecosystem.json`
- Fiscal calendar: `data/fiscal-calendar.json`

## Key Nepal Tax Rules (FY 2082/83)

- **Fiscal year**: Shrawan 1 to Ashar end (mid-July to mid-July)
- **VAT**: 13%, threshold NPR 50L (goods) / NPR 20L (services)
- **TDS consultancy**: 1.5% with VAT invoice, 15% without
- **Corporate tax**: 25% general, 30% banks/telecom/tobacco
- **SSF**: 11% employee + 20% employer = 31%
- **Income tax slabs**: 1%/10%/20%/30%/36%/39% (individual)
- **Depreciation**: WDV (reducing balance) per Schedule 2
- **Capital gains**: Listed 5%/7.5% (365-day split), unlisted 10%/15%

## Language

Respond in the language the user writes in. Default to English for technical terms with Nepali explanations when helpful.
