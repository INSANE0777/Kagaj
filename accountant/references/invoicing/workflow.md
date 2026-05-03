# Invoice Lifecycle Workflow

## Overview

This document describes the complete lifecycle of an invoice in a Nepali business, from creation to final settlement or write-off. Each stage has specific accounting, tax, and compliance implications.

**Legal Basis:** VAT Act 2052, Income Tax Act 2058, NFRS 15 (Revenue from Contracts with Customers)
**See Also:** [mandatory-invoices.md](./mandatory-invoices.md) for invoice content requirements

---

## Stage 1: Invoice Creation (चलानी सिर्जना)

### Trigger

- Goods delivered or service rendered to customer
- Contractual milestone reached
- Advance payment received (advance invoice)

### Process

1. Verify delivery/service completion documentation
2. Gather buyer details (name, address, PAN)
3. Create invoice with sequential number
4. Enter line items: description, quantity, unit price
5. System calculates VAT (13%) and totals
6. Review for accuracy
7. Approve and finalize (lock from editing)
8. Record in sales ledger (Accounts Receivable)

### Accounting Entry

```
Dr.  Accounts Receivable (2300)      NPR 497,200
    Cr.  Sales Revenue (6100)                    NPR 440,000
    Cr.  VAT Payable (5300)                      NPR  57,200
```

### Key Controls

- Invoice number must be unique and sequential
- All mandatory fields must be completed (see [mandatory-invoices.md](./mandatory-invoices.md))
- Invoice must not be editable after approval
- Sales ledger entry must match invoice amount

---

## Stage 2: Invoice Delivery (चलानी वितरण)

### Methods

| Method | Acceptability | Notes |
|--------|-------------|-------|
| Physical delivery | Valid | Original to buyer, copy retained |
| Email (PDF) | Valid | Must be non-editable format |
| Electronic portal | Valid | If buyer can access and download |
| Post/courier | Valid | Keep proof of dispatch |

### Timing

- Invoice should be issued **on or before** the date of supply
- For continuous supplies: invoice at the end of each tax period
- For advance payments: invoice at the time of receipt

### Recording

- Log delivery date in the system
- Track acknowledgement of receipt (if required)
- Follow up on undelivered invoices within 7 days

---

## Stage 3: Payment Tracking (भुक्तानी ट्र्याकिङ)

### Payment Terms

| Term | Description | Typical Use |
|------|------------|-------------|
| Cash | Immediate payment | Retail, small transactions |
| Net 15 | Due within 15 days | Regular suppliers |
| Net 30 | Due within 30 days | Standard B2B |
| Net 60 | Due within 60 days | Large contracts |
| EOM | End of month | Recurring services |

### Payment Methods

| Method | Recording | Notes |
|--------|----------|-------|
| Cash | Cash receipt voucher | Issue receipt immediately |
| Bank transfer | Bank statement reconciliation | Match to invoice |
| Check | Record check number; reconcile on clearing | Track post-dated checks |
| Mobile banking | Transaction reference number | Growing method in Nepal |

### Accounting Entry (Full Payment)

```
Dr.  Bank Account (2200)             NPR 497,200
    Cr.  Accounts Receivable (2300)              NPR 497,200
```

### Accounting Entry (Partial Payment)

```
Dr.  Bank Account (2200)             NPR 300,000
    Cr.  Accounts Receivable (2300)              NPR 300,000
```

### Aging and Follow-up

Maintain an accounts receivable aging report:

| Aging Bucket | Action |
|-------------|--------|
| 0-30 days | Normal; monitor |
| 31-60 days | First reminder |
| 61-90 days | Second reminder; escalate |
| 91-180 days | Formal demand letter; consider provision |
| 181-365 days | Legal notice; provision for bad debt |
| Over 365 days | Write-off consideration; bad debt provision |

---

## Stage 4: TDS Deduction (स्रोतमा कर कटौती)

When the buyer deducts TDS from the payment, the seller receives a net amount.

### Scenario

```
Invoice Amount (VAT inclusive):      NPR 497,200
TDS Deducted by Buyer (1.5%):        NPR   7,458 (on goods/services)
Net Payment Received:                 NPR 489,742
```

### Accounting Entry (Seller's Books)

```
Dr.  Bank Account (2200)             NPR 489,742
Dr.  TDS Receivable (2610)           NPR   7,458
    Cr.  Accounts Receivable (2300)              NPR 497,200
```

### TDS Certificate

- The buyer must issue a TDS certificate to the seller within 15 days
- Certificate shows: TDS amount, date of deduction, PAN of deductor
- Seller claims TDS credit in their income tax return

### TDS Rates (Common Scenarios)

| Payment Type | Rate | Applied On |
|-------------|------|-----------|
| Goods supplied | 1.5% | Invoice amount (VAT exclusive) |
| Works contracts | 1.5% | Invoice amount (VAT exclusive) |
| Services | 15% | Invoice amount (VAT exclusive) |
| Rent | 10% | Rent amount |
| Commission | 15% | Commission amount |
| Consultancy | 15% | Fee amount |

**Important:** TDS is applied on the VAT-exclusive amount in most cases, not the VAT-inclusive total.

---

## Stage 5: Credit Notes (फिर्ती चलानी)

Credit notes reverse or reduce a previously issued invoice.

### When to Issue

| Reason | Description |
|--------|------------|
| Goods returned | Buyer returns defective or unwanted goods |
| Price reduction | Agreed post-invoicing discount |
| Invoice error | Overcharge on original invoice |
| Service deficiency | Partial service failure |

### Process

1. Receive return request or agreement on price adjustment
2. Issue credit note with:
   - Separate sequential number (CN series)
   - Reference to original invoice number and date
   - Reason for credit
   - Amounts (VAT-exclusive, VAT, total)
3. Adjust sales ledger
4. Adjust VAT output (reduce VAT payable)
5. Arrange goods return (if applicable)

### Accounting Entry

```
Dr.  Sales Returns (6400)            NPR 440,000
Dr.  VAT Payable (5300)              NPR  57,200
    Cr.  Accounts Receivable (2300)              NPR 497,200
```

### TDS Adjustment

If TDS was deducted on the original invoice:
- TDS credit remains with the seller (already deducted)
- No adjustment to TDS on the credit note
- TDS certificate still shows the original deduction

---

## Stage 6: Bad Debt Write-off (डुब्लो ऋण मोज्दाफ)

When a receivable becomes irrecoverable, it must be written off.

### Conditions for Write-off

Under Income Tax Act 2058, Section 13, a bad debt is deductible only if:

1. The debt was included in assessable income (invoice was recorded as revenue)
2. Genuine effort was made to collect the debt
3. The debt is genuinely irrecoverable
4. The write-off is recorded in the books of accounts

### Documentation Required

| Document | Purpose |
|----------|---------|
| Original invoice | Proof that revenue was recorded |
| Collection attempts | Letters, emails, legal notices sent to debtor |
| Legal proceedings | Court filings, judgments (if any) |
| Debtor insolvency | Evidence of debtor's inability to pay |
| Management approval | Board resolution or management authorization |
| Aging report | Showing debt age and history |

### Process

1. Review aged receivables report
2. Identify debts meeting write-off criteria
3. Gather supporting documentation
4. Obtain management approval
5. Record write-off entry
6. Adjust VAT output (credit note may be required for VAT adjustment)
7. Claim tax deduction (bad debt expense)

### Accounting Entry (Direct Write-off)

```
Dr.  Bad Debts Written Off (7800)    NPR 497,200
    Cr.  Accounts Receivable (2300)              NPR 497,200
```

### Accounting Entry (Provision-based under NFRS 9)

At year-end, create provision:
```
Dr.  Provision for Bad Debts (7810)  NPR 497,200
    Cr.  Allowance for Doubtful Debts (2309)     NPR 497,200
```

When actually written off:
```
Dr.  Allowance for Doubtful Debts (2309)         NPR 497,200
    Cr.  Accounts Receivable (2300)              NPR 497,200
```

### Tax Treatment

- **NFRS:** Provision based on expected credit loss (can deduct provision before actual write-off)
- **Tax:** Only actual write-off is deductible (timing difference with NFRS)
- The difference creates a temporary difference requiring deferred tax adjustment

### VAT Adjustment

If VAT was charged on the original invoice and the debt is written off:
- Issue a credit note to reverse the output VAT
- File an amended/adjusted VAT return for the period
- Or adjust in the current period's VAT return

---

## Complete Invoice Lifecycle Diagram

```
                    +-------------------+
                    | 1. CREATION       |
                    | Create invoice    |
                    | Record in AR      |
                    +--------+----------+
                             |
                             v
                    +-------------------+
                    | 2. DELIVERY       |
                    | Send to buyer     |
                    | Log delivery      |
                    +--------+----------+
                             |
                             v
                    +-------------------+
                    | 3. PAYMENT        |
                    +--------+----------+
                             |
              +--------------+--------------+
              |              |              |
              v              v              v
        +----------+   +----------+   +-----------+
        | Full     |   | Partial  |   | No        |
        | Payment  |   | Payment  |   | Payment   |
        +----+-----+   +----+-----+   +-----+-----+
             |              |              |
             v              v              v
        +----------+   +----------+   +-----------+
        | TDS?     |   | TDS?     |   | 30+ days: |
        | Record   |   | Record   |   | Follow up |
        | TDS      |   | TDS      |   +-----+-----+
        +----+-----+   +----+-----+         |
             |              |                v
             v              v          +-----------+
        +----------+   +----------+    | Credit    |
        | Settled  |   | Track    |    | Note?     |
        |          |   | Balance  |    +-----+-----+
        +----------+   +----------+          |
                                    +--------+---------+
                                    |                  |
                                    v                  v
                              +-----------+    +-----------+
                              | Credit    |    | Bad Debt  |
                              | Note      |    | Write-off |
                              +-----------+    +-----------+
```

---

## Monthly Invoice Reconciliation

At the end of each Nepali month, reconcile:

- [ ] All invoices issued match sales ledger entries
- [ ] All credit notes match sales returns
- [ ] VAT output on invoices matches VAT return
- [ ] TDS deductions match TDS receivable ledger
- [ ] Outstanding receivables match aging report
- [ ] No invoices are missing from the sequence

---

*References: VAT Act 2052 (Sections 16, 29), Income Tax Act 2058 (Sections 13, 88), NFRS 15, NFRS 9*
