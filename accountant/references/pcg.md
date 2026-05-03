# Guide to Nepal's NFRS-Based Chart of Accounts (PCG)

## Overview

This guide explains the structure, usage, and navigation of Nepal's chart of accounts based on Nepal Financial Reporting Standards (NFRS). It mirrors the role of France's Plan Comptable Général (PCG) but is adapted to Nepal's NAS/NFRS framework.

**Data File:** `data/chart-of-accounts.json`
**Legal Basis:** NFRS Framework issued by the Accounting Standards Board of Nepal (ASB)
**Reference:** See [arborescence.md](./arborescence.md) for the full account tree

---

## What is the Nepal Chart of Accounts?

The chart of accounts (लेखाको सूची) is a structured list of all accounts used to record financial transactions. In Nepal, it follows the 8-class structure aligned with NFRS and the Nepal Accounting Standards (NAS), which are largely converged with International Financial Reporting Standards (IFRS).

### Key Differences from the French PCG

| Aspect | French PCG | Nepal NFRS |
|--------|-----------|------------|
| Classes | 7 classes (0-6) | 8 classes (1-8) |
| Class 0 | Class 0: Commitments, specific accounts | Not applicable (off-balance sheet items noted in disclosures) |
| Framework | Plan Comptable Général (ANC) | NFRS/IFRS converged |
| Account codes | 2-8 digits (hierarchical) | 4 digits (flat within class) |
| Reporting standard | French GAAP / IFRS (for listed) | NFRS (mandatory for all reporting entities) |
| Tax integration | Deeply integrated (BIC/BNC) | Separate tax computation from accounting |

---

## Account Code Format

All accounts use a **4-digit code**:

```
X Y Z Z
│ │ │ │
│ │ └─┴── Account number (00-99)
│ └────── Sub-group (0-9)
└──────── Class (1-8)
```

### Examples

| Code | Meaning |
|------|---------|
| `1000` | Non-current Assets (class level summary) |
| `1200` | Buildings |
| `1201` | Accumulated Depreciation - Buildings |
| `2100` | Cash in Hand |
| `2200` | Bank Accounts |
| `2300` | Accounts Receivable |
| `3100` | Share Capital |
| `5100` | Accounts Payable |
| `6100` | Sales Revenue |
| `7200` | Salary & Wages |

---

## The 8 Classes

### Class 1: Non-current Assets (दीर्घकालीन सम्पत्ति) - 1000-1999

Assets held for more than one fiscal year. Includes tangible assets (property, plant, equipment), intangible assets, and their accumulated depreciation (contra accounts).

**Sub-groups:**
- 1100: Land
- 1200-1209: Buildings and accumulated depreciation
- 1300-1309: Plant & Machinery and accumulated depreciation
- 1400-1409: Furniture & Fixtures and accumulated depreciation
- 1500-1509: Vehicles and accumulated depreciation
- 1600-1609: Computer equipment and accumulated depreciation
- 1700-1709: Intangible assets and accumulated amortization
- 1800-1809: Capital work in progress

### Class 2: Current Assets (अल्पकालीन सम्पत्ति) - 2000-2999

Assets expected to be converted to cash within one fiscal year.

**Sub-groups:**
- 2100: Cash in hand
- 2200: Bank accounts
- 2300: Accounts receivable (trade debtors)
- 2400-2429: Inventories (raw materials, WIP, finished goods)
- 2500: Advances and prepayments
- 2600-2629: Tax assets (VAT input, TDS receivable, advance tax)
- 2700-2799: Other current assets

### Class 3: Equity (स्वमूल) - 3000-3999

Owner's residual interest in the assets after deducting liabilities.

**Sub-groups:**
- 3100: Share capital
- 3200: Share premium
- 3300: Retained earnings
- 3400: Current year profit/loss
- 3500: Statutory reserves
- 3600: Revaluation reserves

### Class 4: Non-current Liabilities (दीर्घकालीन दायित्व) - 4000-4999

Obligations due after one fiscal year.

**Sub-groups:**
- 4100: Long-term bank loans
- 4200: Debentures
- 4300: Deferred tax liability
- 4400: Gratuity and long-term employee benefit provisions
- 4500: Other long-term liabilities

### Class 5: Current Liabilities (अल्पकालीन दायित्व) - 5000-5999

Obligations due within one fiscal year.

**Sub-groups:**
- 5100: Accounts payable (trade creditors)
- 5200: Short-term bank loans and overdrafts
- 5300-5319: Tax liabilities (VAT payable, TDS payable)
- 5400: Income tax payable
- 5500-5519: Employee-related liabilities (salary payable, bonus payable)
- 5600: Other current liabilities

### Class 6: Revenue (आय) - 6000-6999

Income from primary business activities.

**Sub-groups:**
- 6100-6119: Sales revenue (domestic, export)
- 6200: Service revenue
- 6300: Commission income
- 6400-6419: Sales returns and discounts (contra revenue)

### Class 7: COGS / Operating Expenses (लागत र सञ्चालन खर्च) - 7000-7999

Costs related to revenue generation and daily operations.

**Sub-groups:**
- 7100-7119: Cost of goods sold and freight
- 7200-7219: Employee costs (salary, wages, benefits)
- 7300-7319: Premises costs (rent, utilities)
- 7400: Depreciation expense
- 7500-7519: Office and administrative costs
- 7600-7629: Professional and insurance costs
- 7700-7719: Travel, transport, and maintenance
- 7800-7819: Bad debts and provisions

### Class 8: Other Income / Expenses (अन्य आय/खर्च) - 8000-8999

Non-operating income and expenses.

**Sub-groups:**
- 8100-8119: Investment income (interest, dividends)
- 8200-8219: Gains (asset disposal, forex)
- 8300-8329: Finance costs and losses
- 8400-8419: Extraordinary items (donations, fines)
- 8500: Miscellaneous income

---

## Navigating data/chart-of-accounts.json

### File Structure

```json
{
  "version": "1.0",
  "standard": "NFRS",
  "country": "NP",
  "currency": "NPR",
  "accounts": [
    {
      "code": "2300",
      "name": "Accounts Receivable",
      "name_nepali": "प्राप्य रकम",
      "class": 2,
      "group": "Current Assets",
      "sub_group": "Receivables",
      "type": "asset",
      "debit_normal": true,
      "tax_relevant": true,
      "vat_applicable": true,
      "description": "Amounts owed by customers for goods sold or services rendered on credit"
    }
  ]
}
```

### Account Properties

| Property | Type | Description |
|----------|------|-------------|
| `code` | string | 4-digit account code |
| `name` | string | English account name |
| `name_nepali` | string | Nepali account name |
| `class` | integer | Class number (1-8) |
| `group` | string | Group name within class |
| `sub_group` | string | Sub-group name |
| `type` | string | Account type: `asset`, `liability`, `equity`, `revenue`, `expense` |
| `debit_normal` | boolean | `true` if normal balance is debit |
| `tax_relevant` | boolean | `true` if account affects tax computation |
| `vat_applicable` | boolean | `true` if VAT applies to transactions in this account |

### Debit/Credit Rules

| Account Type | Normal Balance | Increases With | Decreases With |
|-------------|---------------|---------------|---------------|
| Assets (Class 1, 2) | Debit | Debit | Credit |
| Equity (Class 3) | Credit | Credit | Debit |
| Liabilities (Class 4, 5) | Credit | Credit | Debit |
| Revenue (Class 6) | Credit | Credit | Debit |
| Expenses (Class 7, 8) | Debit | Debit | Credit |

---

## How to Add Accounts

When adding new accounts to the chart:

1. **Determine the class** based on the account's nature (asset, liability, equity, revenue, expense)
2. **Find the appropriate sub-group** within the class
3. **Assign the next available code** within the sub-group
4. **Set properties** (debit_normal, tax_relevant, vat_applicable)
5. **Add both English and Nepali names**
6. **Update** `data/chart-of-accounts.json`

### Example: Adding a new sub-account

To add "Office Furniture" under Furniture & Fixtures:

```json
{
  "code": "1402",
  "name": "Office Furniture - Desks and Chairs",
  "name_nepali": "कार्यालय फर्निचर - टेबल र कुर्सी",
  "class": 1,
  "group": "Non-current Assets",
  "sub_group": "Furniture & Fixtures",
  "type": "asset",
  "debit_normal": true,
  "tax_relevant": true,
  "vat_applicable": true,
  "description": "Office desks, chairs, and workstation furniture"
}
```

---

## Account Selection Guidance

### Where to Record Common Transactions

| Transaction | Debit Account | Credit Account |
|------------|--------------|----------------|
| Cash sale | 2100 (Cash) | 6100 (Sales Revenue) |
| Credit sale | 2300 (AR) | 6100 (Sales Revenue) |
| Purchase inventory | 2400 (Inventory) | 5100 (AP) or 2100 (Cash) |
| Pay salary | 7200 (Salary) | 2200 (Bank) |
| Receive bank interest | 2200 (Bank) | 8100 (Interest Income) |
| Pay rent | 7300 (Rent) | 2200 (Bank) |
| Record depreciation | 7400 (Depreciation) | 1201 (Accum Depr - Buildings) |
| Collect VAT on sale | 2300 (AR) | 5300 (VAT Payable) |
| Pay VAT to IRD | 5300 (VAT Payable) | 2200 (Bank) |
| TDS deducted by customer | 2610 (TDS Receivable) | 2300 (AR) |
| Provision for bad debts | 7810 (Bad Debt Provision) | 2309 (Allowance for DD) |
| Dividend payment | 3300 (Retained Earnings) | 2200 (Bank) |

---

## Mapping to Financial Statements

| Statement | Accounts Included |
|-----------|------------------|
| **Statement of Financial Position** | Classes 1, 2, 3, 4, 5 |
| **Statement of Comprehensive Income** | Classes 6, 7, 8 |
| **Statement of Cash Flows** | Derived from all classes |
| **Statement of Changes in Equity** | Class 3 (with income from Classes 6, 7, 8) |

---

*References: NFRS Framework, NAS 1 (Presentation of Financial Statements), ASB Nepal, Companies Act 2063*
