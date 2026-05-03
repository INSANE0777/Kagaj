# Chart of Accounts Navigation Guide (Arborescence)

## Overview

This guide explains how to navigate the Nepal NFRS-based chart of accounts used in the Kagaj system. The chart follows the NAS (Nepal Accounting Standards) / NFRS 8-class structure, which is the standard framework for financial reporting in Nepal.

**Data Reference:** `data/chart-of-accounts.json`
**Legal Basis:** Nepal Financial Reporting Standards (NFRS), issued by the Accounting Standards Board of Nepal (ASB)

---

## 8-Class Structure

The chart of accounts is organized into 8 primary classes, each corresponding to a category on the financial statements.

| Class | Code Range | Category | Financial Statement |
|-------|-----------|----------|-------------------|
| 1 | 1000-1999 | Non-current Assets | Balance Sheet (Assets) |
| 2 | 2000-2999 | Current Assets | Balance Sheet (Assets) |
| 3 | 3000-3999 | Equity | Balance Sheet (Equity) |
| 4 | 4000-4999 | Non-current Liabilities | Balance Sheet (Liabilities) |
| 5 | 5000-5999 | Current Liabilities | Balance Sheet (Liabilities) |
| 6 | 6000-6999 | Revenue | Income Statement |
| 7 | 7000-7999 | COGS / Operating Expenses | Income Statement |
| 8 | 8000-8999 | Other Income / Expenses | Income Statement |

---

## Class 1: Non-current Assets (दीर्घकालीन सम्पत्ति)

Long-term assets with useful life exceeding one fiscal year.

| Account | Code | Description |
|---------|------|-------------|
| Land | 1100 | Land and land rights |
| Buildings | 1200 | Structures and improvements |
| Plant & Machinery | 1300 | Manufacturing/operating equipment |
| Furniture & Fixtures | 1400 | Office furniture and fittings |
| Vehicles | 1500 | Motor vehicles |
| Computer Equipment | 1600 | Hardware and peripherals |
| Intangible Assets | 1700 | Software, licenses, goodwill |
| Accumulated Depreciation - Buildings | 1201 | Contra asset |
| Accumulated Depreciation - P&M | 1301 | Contra asset |
| Accumulated Depreciation - Furniture | 1401 | Contra asset |
| Accumulated Depreciation - Vehicles | 1501 | Contra asset |
| Capital Work in Progress | 1800 | Assets under construction |

## Class 2: Current Assets (अल्पकालीन सम्पत्ति)

Assets expected to be converted to cash within one fiscal year.

| Account | Code | Description |
|---------|------|-------------|
| Cash in Hand | 2100 | Petty cash and cash register |
| Bank Accounts | 2200 | All business bank accounts |
| Accounts Receivable | 2300 | Trade debtors |
| Inventory - Raw Materials | 2400 | Input materials |
| Inventory - Finished Goods | 2410 | Goods ready for sale |
| Inventory - Work in Progress | 2420 | Partially completed goods |
| Advance Payments | 2500 | Prepaid expenses, advances to suppliers |
| VAT Input Credit | 2600 | Recoverable VAT on purchases |
| TDS Receivable | 2610 | TDS deducted by customers/payers |
| Advance Tax Paid | 2620 | Quarterly advance tax installments |
| Other Current Assets | 2700 | Deposits, short-term loans to staff |

## Class 3: Equity (स्वमूल)

Owner's interest in the business.

| Account | Code | Description |
|---------|------|-------------|
| Share Capital | 3100 | Authorized and paid-up capital |
| Share Premium | 3200 | Premium on share issuance |
| Retained Earnings | 3300 | Accumulated profits/losses |
| Current Year Profit/Loss | 3400 | Net income for current period |
| General Reserve | 3500 | Statutory reserves |
| Revaluation Reserve | 3600 | Asset revaluation surplus |

## Class 4: Non-current Liabilities (दीर्घकालीन दायित्व)

Obligations due beyond one fiscal year.

| Account | Code | Description |
|---------|------|-------------|
| Long-term Bank Loans | 4100 | Term loans from financial institutions |
| Debentures | 4200 | Issued bonds/debentures |
| Deferred Tax Liability | 4300 | NFRS vs tax timing differences |
| Gratuity Provision | 4400 | Employee gratuity liability |
| Other Long-term Liabilities | 4500 | Lease obligations, etc. |

## Class 5: Current Liabilities (अल्पकालीन दायित्व)

Obligations due within one fiscal year.

| Account | Code | Description |
|---------|------|-------------|
| Accounts Payable | 5100 | Trade creditors |
| Short-term Bank Loans | 5200 | Overdrafts, working capital loans |
| VAT Payable | 5300 | Output VAT collected |
| TDS Payable | 5310 | TDS withheld from payments |
| Income Tax Payable | 5400 | Corporate income tax due |
| Salary Payable | 5500 | Accrued salaries and wages |
| Bonus Payable | 5510 | Festival/year-end bonus accrual |
| Other Current Liabilities | 5600 | Advance from customers, provisions |

## Class 6: Revenue (आय)

Income from primary business activities.

| Account | Code | Description |
|---------|------|-------------|
| Sales Revenue | 6100 | Domestic sales |
| Export Sales | 6110 | Export revenue |
| Service Revenue | 6200 | Service income |
| Commission Income | 6300 | Commission earned |
| Sales Returns | 6400 | Contra revenue (returned goods) |
| Sales Discounts | 6410 | Contra revenue (trade discounts) |

## Class 7: COGS / Operating Expenses (लागत र सञ्चालन खर्च)

Costs directly related to revenue generation and operations.

| Account | Code | Description |
|---------|------|-------------|
| Cost of Goods Sold | 7100 | Direct material and labor cost |
| Freight Inward | 7110 | Transportation on purchases |
| Salary & Wages | 7200 | Employee compensation |
| Rent Expense | 7300 | Office/warehouse rent |
| Utilities | 7310 | Electricity, water, internet |
| Depreciation Expense | 7400 | Systematic asset allocation |
| Office Supplies | 7500 | Consumables |
| Communication | 7510 | Phone, postage, internet |
| Insurance | 7600 | Business insurance premiums |
| Audit Fee | 7610 | Statutory audit charges |
| Legal & Professional | 7620 | Lawyer, consultant fees |
| Travel & Transportation | 7700 | Business travel costs |
| Repairs & Maintenance | 7710 | Asset maintenance |
| Bad Debts Written Off | 7800 | Uncollectible receivables |
| Provision for Bad Debts | 7810 | Allowance for doubtful accounts |

## Class 8: Other Income / Expenses (अन्य आय/खर्च)

Non-operating income and expenses.

| Account | Code | Description |
|---------|------|-------------|
| Interest Income | 8100 | Bank interest, deposits |
| Dividend Income | 8110 | Investment dividends |
| Gain on Asset Disposal | 8200 | Profit on sale of assets |
| Foreign Exchange Gain | 8210 | Currency fluctuation profit |
| Interest Expense | 8300 | Loan interest payments |
| Loss on Asset Disposal | 8310 | Loss on sale of assets |
| Foreign Exchange Loss | 8320 | Currency fluctuation loss |
| Donation/Contribution | 8400 | Charitable donations |
| Fines & Penalties | 8410 | Regulatory penalties |
| Miscellaneous Income | 8500 | Other non-operating income |

---

## How to Use the Chart of Accounts

### Reading Account Codes

Account codes follow a **4-digit format** where:
- **First digit:** Class (1-8)
- **Second digit:** Group within class
- **Third/Fourth digits:** Specific account

Example: `2300` = Class 2 (Current Assets), Group 3 (Receivables), Account 00 (General AR)

### Navigating data/chart-of-accounts.json

The JSON file contains the full chart with:
```json
{
  "accounts": [
    {
      "code": "2300",
      "name": "Accounts Receivable",
      "name_nepali": "प्राप्य रकम",
      "class": 2,
      "group": "Current Assets",
      "type": "asset",
      "debit_normal": true,
      "tax_relevant": true
    }
  ]
}
```

### Adding Sub-accounts

For detailed tracking, create sub-accounts by extending codes:
- `2300` - Accounts Receivable (parent)
- `2301` - Trade Receivables - Domestic
- `2302` - Trade Receivables - Export
- `2309` - Provision for Doubtful Debts (contra)

### Key Accounting Equations

```
Assets (1+2) = Liabilities (4+5) + Equity (3)
Net Income = Revenue (6) - Expenses (7) + Net Other Income/Expenses (8)
```

---

*References: NFRS Framework, NAS 1 (Presentation of Financial Statements), ASB Nepal*
