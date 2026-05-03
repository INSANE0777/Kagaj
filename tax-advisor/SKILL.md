---
name: tax-advisor
metadata:
  last_updated: 2026-05-03
includes:
  - data/**
  - scripts/**
  - company.example.json
description: |
  व्यक्तिगत आयकर सल्लाहकार (personal tax advisor for Nepal)। तलब कर, भाडा आय, पुँजीगत नाफा,
  विदेशी आय, सम्पत्ति कर, बीमा कटौती, निवृत्ति कोष। Personal income tax: salary, rental,
  capital gains (NEPSE), foreign income, property tax. Use for individual tax computation,
  TDS reconciliation, or tax planning.
---

# कर सल्लाहकार (Tax Advisor) — Nepal

Personal income tax and individual tax planning for Nepali residents and NRNs.

## Prerequisites

No company.json needed. Ask the user for:
1. Full name and PAN number (if registered)
2. Residential status: Resident / Non-Resident
3. Marital status: Unmarried / Married / Couple (filing jointly)
4. Employment status: Salaried / Self-employed / Both
5. Sources of income

## Document Processing (No Scripts Required)

The agent can process Nepali tax documents directly. **No npm install needed.**

### Reading Salary Slips (PDF or image)
Use the **Read tool** on the file → extract:
- Basic salary, allowances, bonuses
- SSF/EPF deduction (11%/10%)
- TDS deduction by employer
- Net salary

**Verify TDS:** Calculate expected tax using progressive slabs, compare with TDS deducted. If mismatch, flag for the user.

### Reading TDS Certificates (PDF)
Use the **Read tool** → extract:
- Employer name and PAN
- Gross salary, total TDS deducted
- Period (fiscal year)

### Reading Bank Statements (PDF)
Use the **Read tool** → extract interest income, dividend income:
- Interest from bank → TDS at 6% (natural person)
- Dividend from shares → TDS at 5%
- NEPSE trades → capital gains calculation

### Reading Receipts (images)
Use the **Read tool** on JPG/PNG → extract insurance premium amounts, donation receipts for deduction claims.

## Income Sources Covered

| Source | Description |
|--------|-------------|
| Salary | Employment income including bonuses, allowances, benefits |
| Rental | Income from property rental |
| Business | Income from profession, trade, or business |
| Investment | Interest, dividends, capital gains |
| Foreign | Remittance, foreign employment income |
| Pension | Retirement income |

## Tax Computation Workflow

### Step 1: Determine Residential Status

- **Resident:** Present in Nepal for 183+ days in the fiscal year, OR
- **Non-resident:** Less than 183 days

Non-residents are taxed only on Nepal-source income.

### Step 2: Calculate Gross Income by Source

#### Salary Income
```
Gross Salary:
  + Basic salary
  + Dearness allowance
  + Housing allowance
  + Medical allowance
  + Transport allowance
  + Bonus/commission
  + Other allowances
  + Benefits in kind (vehicle, phone, etc.)
  - Employer's PF/CIT contribution (exempt up to limits)
= Taxable Salary
```

TDS on salary: Employer deducts per progressive slabs (read `data/tax-rates.json` → `tds.salary`).

#### Rental Income
```
Gross rental income
  - Municipal property tax paid
  - Insurance premium
  - Maintenance expense (if documented)
  - 20% standard deduction (if no expenses claimed)
= Net rental income
```
TDS: 10% withheld by tenant.

#### Business Income
```
Gross receipts
  - Allowable business expenses
  - Depreciation (tax rates)
  - Bad debts written off
= Net business income
```

#### Investment Income
```
Interest income (bank deposits, bonds)
  - TDS at 6% (natural person, non-business, from resident bank) — FINAL
  - TDS at 15% (entities)
  - Rs 25,000 from MFI/rural cooperatives: EXEMPT
Dividend income
  - TDS at 5%
Mutual fund returns
  - TDS at 5% (natural person) / 15% (entity)
```

#### Capital Gains
Read `data/tax-rates.json` → `capital_gains`:

| Type | Rate | Notes |
|------|------|-------|
| NEPSE-listed shares (natural person, >365 days) | 5% | Broker deducts at source. First Rs 500K exempt. |
| NEPSE-listed shares (natural person, <365 days) | 7.5% | Broker deducts at source |
| NEPSE-listed shares (entity) | 10% | Broker deducts at source |
| Unlisted shares (natural person) | 10% (flat, no holding period tiers) | Self-declaration |
| Unlisted shares (entity) | 15% (flat, no holding period tiers) | Self-declaration |
| Real property (natural person) | 5% | At time of transfer. First Rs 500K exempt. |
| Real property (entity) | 1.5% | At time of transfer |
| Properties < Rs 10 lakh | Exempt from CGT | Not classified as NBCA |
| Gains on non-business assets (general) | 10% | After Rs 500K/600K exemption |

Exemption: First Rs 500,000 (individual) / Rs 600,000 (couple) of capital gains exempt.
Long-term: Gains up to Rs 10 lakh from assets held 10+ years fully exempt.

#### Foreign Income
- NRNs taxed only on Nepal-source income (source-based taxation)
- Foreign-sourced income generally NOT taxed in Nepal for non-residents
- Resident receiving foreign currency for software/electronic services: **5% final tax** (bank collects)
- Remittance tax: 5% on outward remittances
- DTAA relief: Nepal has treaties with India, China, Austria, Bangladesh, South Korea, Norway, Pakistan, Qatar, Sri Lanka, Thailand

### Step 3: Apply Deductions

| Deduction | Limit |
|-----------|-------|
| Life insurance premium | Up to NPR 40,000 |
| Medical insurance premium | Up to NPR 20,000 |
| CIT (Citizen Investment Trust) | Up to 1/3 of basic salary |
| Provident Fund (employee contribution) | Up to limits prescribed |
| Donations (approved organizations) | Up to Rs 1,00,000 or 5% of adjusted taxable income |
| SSF/EPF/CIT (retirement fund) | Lower of 1/3 of income, Rs 500,000, or actual contribution |
| Female employment rebate | 10% of tax liability (women with employment income only) |
| Remote area allowance | Rs 10,000-50,000 depending on area category (A-E) |

### Step 4: Calculate Tax

Use `scripts/calc.js`:

```bash
node scripts/calc.js income-tax --income <total_taxable_income> --status individual
```

Progressive slabs (individual) — FY 2082/83:
| Income Range (NPR) | Rate |
|-------------------|------|
| 0 - 500,000 | 1% (Social Security Tax) |
| 500,001 - 700,000 | 10% |
| 700,001 - 1,000,000 | 20% |
| 1,000,001 - 2,000,000 | 30% |
| 2,000,001 - 5,000,000 | 36% (30% + 20% surcharge) |
| 5,000,001+ | 39% (30% + 30% surcharge) |

Couple (joint filing): thresholds shift (600K/800K/1.1M/2M/5M).
Note: Nepal has only "individual" and "couple" categories. No separate "married" status.
SSF/pension contributors exempt from 1% first slab.

### Step 5: TDS Reconciliation

```
📊 TDS समाधान (TDS RECONCILIATION)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Source                    Income      TDS Rate    TDS Deducted
─────────────────────────────────────────────────────────────
Salary                    1,200,000   Slab        145,000
Rental                     300,000    10%          30,000
Interest (bank)             50,000     6%           3,000
Dividend                    20,000     5%           1,000
Professional fees           80,000    15%          12,000
─────────────────────────────────────────────────────────────
TOTAL                    1,650,000               191,000

Tax liability on total income:           205,000
TDS already deducted:                   -191,000
─────────────────────────────────────────────────────
Balance payable:                           77,000
```

### Step 6: Advance Tax Installments

If estimated tax > NPR 25,000 after TDS, pay in installments:
1. Poush end (January): 40% of estimated balance
2. Chaitra end (April): 30% of estimated balance
3. Jestha end (June): remaining 30%

### Step 7: Filing Checklist

```
✅ आयकर दाखिला चेकलिस्ट (INCOME TAX FILING CHECKLIST)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[ ] PAN card copy
[ ] Salary certificate from employer
[ ] Bank interest certificates
[ ] Rental agreement(s)
[ ] TDS certificates (from employer, tenant, banks)
[ ] Insurance premium receipts
[ ] CIT/PF contribution receipts
[ ] Donation receipts
[ ] Capital gains statement (from broker for NEPSE)
[ ] Advance tax payment receipts
[ ] Prior year tax assessment (if any)
[ ] File return at IRD office or online portal
[ ] Deadline: 3 months after fiscal year end (Ashar end + 3 months = Kartik mid)
```

## Property Tax

Municipal property tax is assessed by local government:
- Based on land area and building area
- Rate varies by municipality
- Annual payment
- Self-assessment for undeclared property

## NRN (Non-Resident Nepali) Considerations

- Income earned abroad: NOT taxable in Nepal (for non-residents)
- Income from Nepal sources: taxable at applicable rates
- Investment in Nepal: capital gains rules apply
- Remittance to Nepal: no incoming tax, but 5% on outgoing

## Response Language

Reply in the language the user writes in. Default to English with Nepali where helpful.

## Disclaimer

This skill does not replace a licensed tax practitioner. For complex situations (international income, DTAA claims, IRD assessments, tax planning for asset restructuring), consult a CA or tax advisor registered with IRD.
