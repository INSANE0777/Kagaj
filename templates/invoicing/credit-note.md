# CREDIT NOTE

**क्रेडिट नोट / फिर्ती बिल**

---

## Original Invoice Reference

| Field | Value |
|-------|-------|
| **Original Invoice No** | {{original_invoice_number}} |
| **Original Invoice Date** | {{original_invoice_date}} |

---

## Issued By / जारीकर्ता

| Field | Value |
|-------|-------|
| **Business Name** | {{seller.name}} |
| **PAN** | {{seller.pan}} |
| **Address** | {{seller.address}} |

## Issued To / प्राप्तकर्ता

| Field | Value |
|-------|-------|
| **Name** | {{buyer.name}} |
| **PAN** | {{buyer.pan}} |
| **Address** | {{buyer.address}} |

---

## Credit Note Details

| Field | Value |
|-------|-------|
| **Credit Note Number** | {{credit_note_number}} |
| **Date (BS)** | {{date_bs}} |
| **Date (AD)** | {{date_ad}} |

---

## Reason for Credit Note / कारण

{{reason}}

---

## Items

| S.N. | Description | Qty | Unit Price (NPR) | Amount (NPR) |
|------|-------------|-----|------------------|--------------|
| 1 | {{items.0.description}} | {{items.0.quantity}} | {{items.0.unit_price}} | {{items.0.amount}} |

---

## Summary

| | Amount (NPR) |
|---|---|
| **Subtotal (excl. VAT)** | {{subtotal}} |
| **VAT @ {{vat_rate}}%** | {{vat_amount}} |
| **CREDIT AMOUNT** | **{{total}}** |

---

## Impact on VAT Return

The original VAT return period in which the original invoice was reported may require adjustment. This credit note reduces the output VAT liability for the seller and the input VAT credit for the buyer.

---

## Signature

| | |
|---|---|
| ________________ | ________________ |
| Authorized Signatory (Issued By) | Accepted By (Received) |

---

*This credit note is issued in accordance with VAT Act 2052. यो क्रेडिट नोट भ्याट ऐन, २०५२ अनुसार जारी गरिएको हो।*
