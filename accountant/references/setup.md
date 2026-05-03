# Initial Accounting Setup Guide for Nepali Companies

## Overview

This guide walks through the essential steps to set up compliant accounting for a business in Nepal. It covers legal registration, tax registration, chart of accounts selection, fiscal year configuration, and initial system setup.

**Legal Basis:** Companies Act 2063, Income Tax Act 2058, VAT Act 2052, NFRS (Nepal Financial Reporting Standards)

---

## Step 1: Company Registration at OCR

Register the entity at the Office of the Company Registrar (OCR - कम्पनी रजिस्ट्रारको कार्यालय).

- **Authority:** Office of the Company Registrar, Tripureshwor, Kathmandu
- **Governing Law:** Companies Act 2063 (2006)
- **Documents Required:**
  - Memorandum of Association (नियमावली)
  - Articles of Association (संविधान)
  - Director/shareholder citizenship certificates or passport copies
  - Registered office address proof
  - Digital signatures of promoters
- **Output:** Certificate of Incorporation with Company Registration Number
- **Online Portal:** https://ocr.gov.np

## Step 2: PAN Registration from IRD

Obtain a Permanent Account Number (PAN) from the Inland Revenue Department.

- **Authority:** Inland Revenue Department (आन्तरिक राजस्व विभाग)
- **Governing Law:** Income Tax Act 2058
- **Process:**
  1. Apply online at https://ird.gov.np or at the local tax office
  2. Submit: Company registration certificate, MOA/AOA, director PAN copies, bank account details
  3. Receive 9-digit PAN
- **PAN Format:** XXXXXXXXXXX (11 digits for entities as of recent updates)
- **Timeline:** Usually within 3-7 working days
- **Note:** PAN is mandatory for all entities regardless of turnover

## Step 3: VAT Registration (if applicable)

Register for VAT if annual turnover exceeds NPR 50 lakh (NPR 5,000,000) or if engaged in VAT-liable activities.

- **Authority:** Inland Revenue Department / local tax office
- **Governing Law:** VAT Act 2052
- **Threshold:** NPR 50,00,000 (fifty lakh) annual turnover
- **Voluntary Registration:** Available below threshold for input tax credit recovery
- **Output:** VAT registration certificate with TIN (Taxpayer Identification Number)
- **Details:** See [tva.md](./tva.md) for full VAT guide

## Step 4: NFRS Chart of Accounts Setup

Set up the chart of accounts following Nepal Financial Reporting Standards (NFRS), based on the NAS 8-class structure.

- **Reference:** See [pcg.md](./pcg.md) and [arborescence.md](./arborescence.md)
- **Data File:** `data/chart-of-accounts.json`
- **Key Decisions:**
  - Select account classes relevant to the business
  - Set up sub-accounts for detailed tracking
  - Configure cost centers if applicable
  - Map accounts to financial statement line items

### Account Code Format

| Code | Class |
|------|-------|
| 1XXX | Non-current Assets |
| 2XXX | Current Assets |
| 3XXX | Equity |
| 4XXX | Non-current Liabilities |
| 5XXX | Current Liabilities |
| 6XXX | Revenue |
| 7XXX | Cost of Goods Sold / Operating Expenses |
| 8XXX | Other Income / Expenses |

## Step 5: Fiscal Year Configuration

Nepal's fiscal year runs from **Shrawan 1 to Ashar end** (mid-July to mid-July approximately).

- **Legal Basis:** Income Tax Act 2058, Section 2(a)
- **Fiscal Year:** Shrawan 1 (भाद्र १) to Ashar end (असार अन्तिम)
- **Approximate Gregorian:** Mid-July to mid-July
- **Configuration:**
  - Set fiscal year start: Shrawan 1
  - Set fiscal year end: Ashar 30 (or 31 in leap year)
  - All reporting periods align to Nepali calendar months
- **See:** [calendar.md](./calendar.md) for full fiscal calendar

## Step 6: Business Bank Account

Open a dedicated business bank account.

- **Documents:** PAN certificate, company registration certificate, board resolution
- **Requirement:** All business transactions should flow through this account
- **Bank Statement:** Required for tax filing and audit purposes
- **Tip:** Keep personal and business finances completely separate

## Step 7: Company Configuration File

Create `company.json` in the project root with the following structure:

```json
{
  "company_name": "Example Pvt. Ltd.",
  "company_name_nepali": "उदाहरण प्रा. लि.",
  "registration_number": "XXXXXXXXX",
  "registration_date": "2081-01-15",
  "pan": "XXXXXXXXXXX",
  "vat_registered": true,
  "vat_number": "XXXXXXXXXXX",
  "fiscal_year": {
    "start_month": "Shrawan",
    "end_month": "Ashar",
    "current_fy": "2081/82"
  },
  "registered_address": "Kathmandu, Nepal",
  "sector": "Trading",
  "nfrs_applicable": true,
  "legal_form": "private_limited",
  "financial_year_start": "2081-04-01",
  "financial_year_end": "2082-03-31",
  "currency": "NPR",
  "reporting_currency": "NPR"
}
```

## Step 8: Ongoing Compliance Calendar

Set up reminders for recurring obligations:

| Obligation | Frequency | Deadline | Reference |
|-----------|-----------|----------|-----------|
| VAT Return | Monthly | 25th of next month | VAT Act 2052 |
| TDS Deposit | Monthly | 25th of next month | Income Tax Act 2058 |
| Income Tax Return | Annual | 3 months after FY end | Income Tax Act 2058 |
| Advance Tax | Quarterly | Poush/Chaitra/Jestha | Income Tax Act 2058 |
| PAN Renewal | Annual | By Ashar end | Income Tax Act 2058 |
| Annual Return (OCR) | Annual | Within 1 month of AGM | Companies Act 2063 |

## Step 9: Record Retention Requirements

- **Minimum Retention:** 7 years from end of fiscal year
- **Legal Basis:** Income Tax Act 2058, Section 80
- **Records Include:** Invoices, vouchers, bank statements, ledgers, tax returns, audit reports
- **Format:** Physical or electronic (ensure accessibility for audits)
- **See:** [invoicing/numbering-retention.md](./invoicing/numbering-retention.md)

## Common Pitfalls

1. **Mixing fiscal years:** Always use Shrawan-Ashar, not April-March or calendar year
2. **Late PAN registration:** Can result in penalties from IRD
3. **Skipping VAT threshold check:** Monitor turnover quarterly to avoid retrospective penalties
4. **Inadequate chart of accounts:** Set up enough detail at the start to avoid mid-year restructuring
5. **Personal/business mixing:** Maintain strict separation from day one

---

*References: Income Tax Act 2058, VAT Act 2052, Companies Act 2063, NFRS/NAS Standards*
