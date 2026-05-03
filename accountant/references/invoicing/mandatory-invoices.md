# Mandatory Invoice Content Under Nepal VAT Act

## Overview

Under the VAT Act 2052 and VAT Rules 2053, all VAT-registered persons must issue tax invoices containing prescribed information. This document details the mandatory content for standard invoices, credit notes, and debit notes.

**Legal Basis:** VAT Act 2052, Section 16; VAT Rules 2053, Rule 8
**See Also:** [setup-invoicing.md](./setup-invoicing.md) for implementation guidance

---

## 1. Standard Tax Invoice (कर चलानी)

A tax invoice must be issued for every taxable supply made by a VAT-registered person.

### Mandatory Content

| # | Field | Description | Example |
|---|-------|------------|---------|
| 1 | **Invoice Title** | Clearly identified as "Tax Invoice" (कर चलानी) | "TAX INVOICE" / "कर चलानी" |
| 2 | **Seller's Name** | Full legal name of the supplier | "ABC Trading Pvt. Ltd." |
| 3 | **Seller's Address** | Registered business address | "Kathmandu-10, Nepal" |
| 4 | **Seller's PAN** | Permanent Account Number | "XXXXXXXXXXX" |
| 5 | **Seller's VAT Number** | VAT registration number (if VAT-registered) | "XXXXXXXXXXX" |
| 6 | **Invoice Number** | Sequential, unique, without gaps | "INV-2081-0001" |
| 7 | **Invoice Date** | Date of issue (Bikram Sambat or Gregorian) | "2081-04-15" or "2024-07-29" |
| 8 | **Buyer's Name** | Full name of the buyer | "XYZ Corporation Ltd." |
| 9 | **Buyer's Address** | Buyer's address | "Lalitpur-5, Nepal" |
| 10 | **Buyer's PAN** | PAN of the buyer (for B2B transactions) | "XXXXXXXXXXX" |
| 11 | **Description of Goods/Services** | Clear description of items supplied | "Laptop Computer - Dell Inspiron 15" |
| 12 | **Quantity** | Number of units | "5" |
| 13 | **Unit Price** | Price per unit (VAT exclusive) | "NPR 85,000" |
| 14 | **Total Amount (VAT Exclusive)** | Subtotal before VAT | "NPR 425,000" |
| 15 | **VAT Rate** | Applicable VAT rate | "13%" |
| 16 | **VAT Amount** | Tax amount calculated | "NPR 55,250" |
| 17 | **Total Amount (VAT Inclusive)** | Grand total including VAT | "NPR 480,250" |
| 18 | **Currency** | Currency of the invoice | "NPR" |

### Additional Recommended Fields

While not all legally mandated, these are best practice:

| Field | Description |
|-------|------------|
| Buyer's contact | Phone or email for delivery/communication |
| Payment terms | Due date or payment terms (e.g., "Net 30") |
| Delivery terms | Shipping/delivery method |
| Purchase order reference | Buyer's PO number |
| Bank details | For payment remittance |
| Authorized signature | Name and signature of authorized person |

---

## 2. Credit Note (फिर्ती चलानी)

A credit note must be issued when:

- Goods are returned by the buyer
- Services are found to be deficient
- An error in the original invoice needs correction
- A price reduction or discount is granted after invoicing

### Mandatory Content

| # | Field | Description |
|---|-------|------------|
| 1 | **Title** | "Credit Note" / "फिर्ती चलानी" |
| 2 | **Credit Note Number** | Sequential, unique number (separate series from invoices) |
| 3 | **Credit Note Date** | Date of issue |
| 4 | **Reference to Original Invoice** | Original invoice number and date being credited |
| 5 | **Reason for Credit** | Return, price adjustment, error correction, etc. |
| 6 | **Seller's Name and PAN/VAT** | Same as original invoice |
| 7 | **Buyer's Name and PAN** | Same as original invoice |
| 8 | **Description of Items** | Goods/services being credited |
| 9 | **Quantity** | Number of units returned/credited |
| 10 | **Amount (VAT Exclusive)** | Credit amount before VAT |
| 11 | **VAT Rate and Amount** | VAT on the credited amount |
| 12 | **Total Credit Amount** | Total including VAT |

### Tax Impact

- Credit notes reduce the seller's output VAT for the period
- If the buyer had claimed ITC on the original invoice, the buyer must reduce their ITC
- Both parties must adjust their VAT returns in the period the credit note is issued

---

## 3. Debit Note (डेबिट चलानी)

A debit note must be issued when:

- An additional amount is charged after the original invoice
- An error in the original invoice results in undercharging
- A price increase is agreed upon post-invoicing

### Mandatory Content

| # | Field | Description |
|---|-------|------------|
| 1 | **Title** | "Debit Note" / "डेबिट चलानी" |
| 2 | **Debit Note Number** | Sequential, unique number (separate series) |
| 3 | **Debit Note Date** | Date of issue |
| 4 | **Reference to Original Invoice** | Original invoice number and date |
| 5 | **Reason for Debit** | Price adjustment, error correction, additional charges |
| 6 | **Seller's Name and PAN/VAT** | Same as original invoice |
| 7 | **Buyer's Name and PAN** | Same as original invoice |
| 8 | **Description of Items** | Items being additionally charged |
| 9 | **Amount (VAT Exclusive)** | Additional amount before VAT |
| 10 | **VAT Rate and Amount** | VAT on the additional amount |
| 11 | **Total Debit Amount** | Total including VAT |

---

## 4. Export Invoices (निर्यात चलानी)

Export invoices are zero-rated (0% VAT). Additional requirements:

| Field | Description |
|-------|------------|
| Export declaration number | Customs export declaration reference |
| Country of destination | Final destination of goods |
| Shipping details | Port of loading, vessel/flight |
| Currency | May be in foreign currency (USD, EUR, etc.) |
| Exchange rate | Rate used for NPR conversion (if foreign currency) |
| Bank realization certificate | Proof of foreign currency receipt |

---

## 5. Import Documentation (आयात कागजात)

When goods are imported, the customs declaration serves as the tax document:

| Document | Purpose |
|----------|---------|
| Customs declaration (Bill of Entry) | Primary document for VAT on imports |
| Commercial invoice from supplier | Supporting document |
| Bill of Lading / Airway Bill | Shipping evidence |
| Certificate of origin | If preferential tariff applies |
| Insurance certificate | If insured value differs |

**Import VAT:** 13% on CIF (Cost, Insurance, Freight) value + customs duty

---

## 6. Invoice Format Best Practices

### Language

- Invoices may be in **English or Nepali** (or both)
- Bilingual format recommended for clarity

### Physical vs. Digital

| Format | Validity | Notes |
|--------|---------|-------|
| Printed invoice | Valid | Must have all mandatory fields |
| Handwritten invoice | Valid | Must be legible; all fields required |
| Digital/electronic invoice | Valid | Must be in a non-editable format after issuance |
| PDF invoice | Valid | Widely accepted |
| Electronic invoice (e-invoice) | Valid | If issued through IRD-recognized system |

### Record Retention

- All invoices (issued and received) must be retained for **7 years**
- Electronic copies acceptable if readily accessible
- See [numbering-retention.md](./numbering-retention.md) for retention rules

---

## 7. Common Mistakes to Avoid

1. **Missing PAN/VAT number:** The seller's PAN/VAT number is mandatory
2. **Incorrect VAT calculation:** Must be 13% of the VAT-exclusive amount
3. **No sequential numbering:** Every invoice must have a unique, sequential number
4. **Missing buyer PAN:** Required for B2B transactions to claim ITC
5. **Combined VAT and non-VAT items:** Must clearly separate taxable and exempt items
6. **No credit note for returns:** Returns must always be accompanied by a credit note
7. **Missing date:** Invoice date is mandatory (both BS and AD dates recommended)

---

## 8. Sample Invoice Template

```
+--------------------------------------------------------------+
|                     TAX INVOICE                               |
|                     कर चलानी                                  |
+--------------------------------------------------------------+
| Seller: ABC Trading Pvt. Ltd.                                |
| Address: Kathmandu-10, Nepal                                 |
| PAN: XXXXXXXXXXX          VAT No: XXXXXXXXXXX                |
+--------------------------------------------------------------+
| Invoice No: INV-2081-0042     Date: 2081-05-15               |
+--------------------------------------------------------------+
| Buyer: XYZ Corporation Ltd.                                  |
| Address: Lalitpur-5, Nepal                                   |
| PAN: YYYYYYYYYYY                                             |
+--------------------------------------------------------------+
| S.No | Description         | Qty | Rate      | Amount       |
|------|---------------------|-----|-----------|--------------|
| 1    | Laptop - Dell 15    | 5   | 85,000.00 | 425,000.00   |
| 2    | Mouse - Wireless    | 10  | 1,500.00  |  15,000.00   |
+--------------------------------------------------------------+
|                                Subtotal:     NPR 440,000.00  |
|                                VAT (13%):    NPR  57,200.00  |
|                                TOTAL:        NPR 497,200.00  |
+--------------------------------------------------------------+
| Payment Terms: Net 30 days                                   |
| Bank: Nepal Bank Ltd.                                        |
| Account: 0000000000000                                       |
+--------------------------------------------------------------+
| Authorized Signatory: _______________                        |
+--------------------------------------------------------------+
```

---

*References: VAT Act 2052 (Section 16), VAT Rules 2053 (Rule 8), Income Tax Act 2058 (Section 80)*
