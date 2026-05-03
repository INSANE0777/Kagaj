# TAX INVOICE

**कर बिल** — Issued in accordance with VAT Act 2052, Section 16

---

## Seller / विक्रेता

| Field | Value |
|-------|-------|
| **Business Name** | {{seller.name}} |
| **PAN** | {{seller.pan}} |
| **Address** | {{seller.address}} |

## Buyer / क्रेता

| Field | Value |
|-------|-------|
| **Name** | {{buyer.name}} |
| **PAN** | {{buyer.pan}} |
| **Address** | {{buyer.address}} |

---

## Invoice Details

| Field | Value |
|-------|-------|
| **Invoice Number** | {{invoice_number}} |
| **Date (BS)** | {{date_bs}} |
| **Date (AD)** | {{date_ad}} |
| **Payment Terms** | {{payment_terms}} |

---

## Items

| S.N. | Description | Qty | Unit Price (NPR) | Amount (NPR) |
|------|-------------|-----|------------------|--------------|
| 1 | {{items.0.description}} | {{items.0.quantity}} | {{items.0.unit_price}} | {{items.0.amount}} |
| 2 | {{items.1.description}} | {{items.1.quantity}} | {{items.1.unit_price}} | {{items.1.amount}} |
| 3 | {{items.2.description}} | {{items.2.quantity}} | {{items.2.unit_price}} | {{items.2.amount}} |

---

## Summary

| | Amount (NPR) |
|---|---|
| **Subtotal (excl. VAT)** | {{subtotal}} |
| **VAT @ {{vat_rate}}%** | {{vat_amount}} |
| **TDS Deducted** | {{tds_deducted}} |
| **TOTAL AMOUNT** | **{{total}}** |

---

## Bank Details

| Field | Value |
|-------|-------|
| **Bank** | {{bank_details.bank}} |
| **Account No** | {{bank_details.account}} |

---

## Signature

| | |
|---|---|
| ________________ | ________________ |
| Authorized Signatory (Seller) | Received By (Buyer) |

---

*This is a tax invoice issued under VAT Act 2052, Section 16. यो कर बिल भ्याट ऐन, २०५२ को धारा १६ अनुसार जारी गरिएको हो।*
