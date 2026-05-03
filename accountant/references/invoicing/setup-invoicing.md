# Setting Up Compliant Invoicing

## Overview

This guide walks through setting up an invoicing system that complies with Nepal's VAT Act 2052 and Income Tax Act 2058. It covers mandatory fields, format requirements, numbering systems, and digital versus physical requirements.

**Legal Basis:** VAT Act 2052 (Section 16), VAT Rules 2053 (Rule 8), Income Tax Act 2058
**See Also:** [mandatory-invoices.md](./mandatory-invoices.md) for detailed field requirements

---

## Step 1: Determine Invoice Types Needed

Based on your business, determine which invoice types you will issue:

| Invoice Type | When to Use | VAT Treatment |
|-------------|------------|---------------|
| Tax Invoice | All taxable B2B sales | 13% VAT charged |
| Simplified Invoice | Retail sales below NPR 5,000 | 13% VAT (may be simplified) |
| Export Invoice | Sales to foreign buyers | 0% (zero-rated) |
| Proforma Invoice | Pre-sale quotation | No VAT (not a tax invoice) |
| Credit Note | Returns, adjustments | Reduces VAT |
| Debit Note | Additional charges | Increases VAT |
| Receipt | Cash payment acknowledgement | Include VAT if taxable |

---

## Step 2: Configure Mandatory Fields

Every tax invoice must contain these fields. Configure your invoicing system to include them as required fields.

### Seller Information (Auto-populated)

| Field | Source | Example |
|-------|--------|---------|
| Company Name | company.json | "ABC Trading Pvt. Ltd." |
| Company Address | company.json | "Kathmandu-10, Nepal" |
| PAN Number | company.json | "XXXXXXXXXXX" |
| VAT Number | company.json (if registered) | "XXXXXXXXXXX" |

### Invoice Header (Auto-generated)

| Field | Logic | Example |
|-------|-------|---------|
| Invoice Number | Auto-increment from configured series | "INV-2081-0042" |
| Invoice Date | Current date (BS or AD format) | "2081-05-15" |
| Due Date | Invoice date + payment terms | "2081-06-15" (Net 30) |

### Buyer Information (Input required)

| Field | Required For | Validation |
|-------|-------------|-----------|
| Buyer Name | All invoices | Non-empty |
| Buyer Address | All invoices | Non-empty |
| Buyer PAN | B2B invoices | 11-digit PAN format |
| Buyer VAT Number | If buyer is VAT-registered | Valid VAT number |

### Line Items (Input required)

| Field | Validation | Example |
|-------|-----------|---------|
| Description | Non-empty, clear description | "Laptop - Dell Inspiron 15" |
| Quantity | Positive number | "5" |
| Unit Price | Positive number, VAT-exclusive | "85,000.00" |
| Discount (if applicable) | Percentage or amount | "5%" or "4,250.00" |
| Line Total | Auto-calculated | "425,000.00" |

### Totals (Auto-calculated)

| Field | Calculation | Example |
|-------|------------|---------|
| Subtotal (VAT-exclusive) | Sum of all line totals | "440,000.00" |
| VAT Amount | Subtotal x 13% | "57,200.00" |
| Discount (if applicable) | Agreed discount | "0.00" |
| **Total (VAT-inclusive)** | Subtotal + VAT - Discount | "497,200.00" |

---

## Step 3: Set Up Numbering System

### Recommended Format

```
[Type]-[FY]-[Sequential Number]

Examples:
INV-2081-0001    (Sales Invoice #1, FY 2081/82)
CN-2081-0001     (Credit Note #1, FY 2081/82)
DN-2081-0001     (Debit Note #1, FY 2081/0001)
PI-2081-0001     (Proforma Invoice #1, FY 2081/82)
```

### Configuration

Set the following parameters at the start of each fiscal year:

```json
{
  "invoicing": {
    "fiscal_year": "2081/82",
    "prefixes": {
      "sales_invoice": "INV",
      "credit_note": "CN",
      "debit_note": "DN",
      "proforma": "PI",
      "receipt": "RCP"
    },
    "start_number": 1,
    "padding_digits": 4,
    "yearly_reset": true,
    "separator": "-",
    "format": "{prefix}-{year}-{number}"
  }
}
```

### Rules

1. **Never skip numbers** - Cancelled invoices keep their number
2. **Never reuse numbers** - Issue a credit note instead of voiding
3. **Reset at FY start** - Start from 0001 at Shrawan 1
4. **Document the system** - Maintain a log of series used

---

## Step 4: VAT Invoice Format

### For B2B Transactions (Business to Business)

Full tax invoice with all mandatory fields. Buyer can claim input VAT credit.

```
Requirements:
- Seller's PAN and VAT number
- Buyer's name, address, and PAN
- Sequential invoice number
- Date of supply
- Description, quantity, rate, amount for each item
- VAT-exclusive amount, VAT rate, VAT amount, total
- Currency (NPR)
```

### For B2C Transactions (Business to Consumer)

Simplified invoices acceptable for retail sales:

```
Requirements (simplified):
- Seller's name and VAT number
- Invoice number (can be batch/POS number)
- Date
- Description of goods
- Total amount (VAT-inclusive acceptable)
- VAT amount must be determinable
```

**Simplified invoice threshold:** Individual transaction value below NPR 5,000

### For Exports

```
Additional requirements beyond standard invoice:
- Country of destination
- Export declaration reference (customs)
- Zero-rated VAT (0%)
- Foreign currency amount (if applicable)
- Exchange rate used
```

---

## Step 5: Digital vs. Physical Requirements

### Physical Invoices

| Aspect | Requirement |
|--------|------------|
| Paper | White paper (bond or equivalent) |
| Ink | Permanent ink (not pencil) |
| Copies | Minimum 2 (original to buyer, copy retained) |
| Carbon copy | Acceptable for duplicate/triplicate |
| Pre-printed | Allowed; must have sequential numbers |
| Handwritten | Acceptable if legible and complete |

### Digital / Electronic Invoices

| Aspect | Requirement |
|--------|------------|
| Format | PDF or other non-editable format after issuance |
| Signature | Digital signature recommended; physical print-out acceptable |
| Storage | Must be stored electronically with backup |
| Retrieval | Must be producible on demand by tax officials |
| Backup | Regular backup to separate storage or cloud |
| Integrity | Must not be editable after issuance |

### Accounting Software Configuration

If using accounting software, ensure:

1. **Invoice template** includes all mandatory fields
2. **Auto-numbering** is configured with the correct format
3. **VAT calculation** is automatic (13% of taxable amount)
4. **Separate series** for invoices, credit notes, debit notes
5. **Non-editable** after issuance (or audit trail for changes)
6. **Print capability** for physical copies
7. **Export capability** for digital records

---

## Step 6: Workflow Setup

### Invoice Creation Process

1. **Receive order/contract** from customer
2. **Verify** buyer details (name, address, PAN)
3. **Create invoice** in the system
4. **Auto-populate** seller details, invoice number, date
5. **Enter** line items with descriptions, quantities, rates
6. **System calculates** VAT and totals
7. **Review** invoice for accuracy
8. **Approve** and finalize (lock from editing)
9. **Deliver** to buyer (print or electronic)
10. **Record** in sales ledger

### Approval Controls

| Control | Description |
|---------|------------|
| Draft mode | Invoices can be edited before approval |
| Approval step | Manager or authorized person approves before issuance |
| Lock mechanism | Approved invoices cannot be modified |
| Void procedure | Only via credit note; no deletion |
| Audit trail | All changes logged with timestamp and user |

---

## Step 7: Compliance Checklist

Before going live with the invoicing system:

- [ ] All mandatory fields are included on invoice template
- [ ] Numbering system is configured correctly
- [ ] VAT calculation is automatic and accurate (13%)
- [ ] Separate series for invoices, credit notes, debit notes
- [ ] Seller's PAN and VAT number are correctly displayed
- [ ] Buyer PAN field is required for B2B transactions
- [ ] Invoice date format is clear (BS and/or AD)
- [ ] Print layout is legible and professional
- [ ] Digital format is non-editable after issuance
- [ ] Backup and storage procedures are in place
- [ ] Staff trained on invoice creation and cancellation procedures
- [ ] Cancellation policy documented (credit note only, no deletion)

---

## Step 8: Common Setup Mistakes

| Mistake | Impact | Solution |
|---------|--------|----------|
| Missing PAN/VAT number | Buyer cannot claim ITC; penalty risk | Add to template as required field |
| Wrong VAT rate | Over/under payment of VAT | Configure 13% as default |
| Gaps in numbering | Audit flags; penalties | Disable deletion; use credit notes |
| No buyer PAN on B2B | ITC denied to buyer | Make PAN field required for business customers |
| Editable after issuance | Audit trail gaps | Lock invoices after approval |
| No backup of digital records | Data loss risk | Implement daily backup |
| Mixed invoice series | Confusion during audit | Use separate prefixes for each type |
| Printing VAT-inclusive price only | Cannot determine VAT amount | Show VAT-exclusive and VAT separately |

---

*References: VAT Act 2052 (Section 16), VAT Rules 2053 (Rule 8), Income Tax Act 2058 (Section 80)*
