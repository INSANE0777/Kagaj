# TDS (Tax Deducted at Source) Mechanism

Reference for Kagaj tax-advisor. Covers the TDS system in Nepal including employer obligations, rates, filing, and reconciliation.

## Overview

TDS (Srotasma Ghatauit Kar) is a mechanism where tax is deducted at the source of income payment. The payer (deductor) withholds tax and deposits it with IRD on behalf of the payee (deductee).

### Legal Basis

- **Income Tax Act 2058**, Sections 56-66
- **Income Tax Rules 2059**, procedural rules
- **Finance Act** (annual) for current rates
- **IRD Circulars** for specific guidance

## Employer Obligations (Rojgardata Kartavya)

### Registration

- Employer must be registered as a **TDS Agent** with IRD
- Obtains a TDS registration number (separate from PAN in some cases)
- Must file TDS returns even if no tax was deducted (nil return)

### Monthly TDS on Salary

1. **Estimate annual salary** at the start of the fiscal year
2. **Determine annual tax** using progressive slabs
3. **Divide by 12** for monthly TDS amount
4. **Adjust** for changes (bonus, increment, leave without pay)
5. **Deduct** from employee's monthly salary
6. **Deposit** with IRD by the 7th of the following month (or 15th for electronic payment)

### Salary TDS Calculation Process

```
Step 1: Estimate Annual Gross Salary
  Basic Salary + Allowances + Bonus (estimated) + Benefits in Kind
  = Annual Gross Salary

Step 2: Subtract Allowable Deductions (if declared by employee)
  CIT contribution + PF contribution + Insurance premium
  = Annual Taxable Salary

Step 3: Apply Progressive Slabs (from income-tax-mechanism.md)
  = Annual Tax Liability

Step 4: Monthly TDS = Annual Tax Liability / 12
```

### Example: Monthly TDS Calculation

```
Employee: Unmarried, monthly salary NPR 100,000
Annual salary: NPR 1,200,000
CIT declared: NPR 50,000/year

Assessable income: NPR 1,200,000 - NPR 50,000 = NPR 1,150,000

Tax calculation:
  Slab 1: NPR 500,000 x 1%  = NPR 5,000
  Slab 2: NPR 200,000 x 10% = NPR 20,000
  Slab 3: NPR 300,000 x 20% = NPR 60,000
  Slab 4: NPR 150,000 x 30% = NPR 45,000
  Annual tax = NPR 130,000

  Monthly TDS = NPR 130,000 / 12 = NPR 10,833 (rounded)
```

### Adjustments During the Year

| Event | Adjustment |
|-------|-----------|
| Salary increment | Recalculate from month of increment |
| Bonus payment | Add to annual estimate, recalculate |
| Leave without pay | Reduce annual estimate, recalculate |
| Employee joins mid-year | Annualize salary for remaining months |
| Employee leaves | Final TDS on full and final settlement |
| Employee submits deduction proofs | Recalculate with updated deductions |

## TDS Rates Summary

### Employment Income (Section 56)

| Payment Type | Rate | Notes |
|-------------|------|-------|
| Monthly salary | Progressive slabs | Annual computation / 12 |
| Bonus | Same as salary | Added to annual estimate |
| Allowances | Same as salary | Included in gross salary |
| Contract employee (no employer-employee relationship) | 15% | If no PAN, 20% |

### Rental Income (Section 57)

| Payment Type | Rate | Notes |
|-------------|------|-------|
| House/property rent | **10%** | On monthly rent amount |
| Land rent | **10%** | On monthly/annual rent |
| Rent to non-resident | **15%** | Higher rate for non-residents |

- Tenant (payer) must deduct TDS on rent payments
- Must deposit TDS by 15th of the following month
- Must issue TDS certificate to landlord

### Professional / Technical Service Fees (Section 58)

| Payment Type | Rate |
|-------------|------|
| Professional fees (to resident) | **15%** |
| Technical service fees (to resident) | **15%** |
| Consultancy fees (to resident, with VAT invoice) | **1.5%** |
| Consultancy fees (to resident, without VAT invoice) | **15%** |
| Professional fees (to non-resident) | **15%** |
| If no PAN provided | **20%** |

### Contract Payments (Section 59)

| Payment Type | Rate |
|-------------|------|
| Supply contract | **1.5%** |
| Service contract | **1.5%** |
| Construction contract | **1.5%** |
| Transport contract | **1.5%** |
| Contract to non-resident | **3%** |
| If no PAN provided | Additional surcharge |

### Interest Payments (Section 60)

| Payment Type | Rate | Notes |
|-------------|------|-------|
| Bank interest (savings, natural person) | **6%** (final) | Bank deducts at source |
| Bank interest (fixed deposit, natural person) | **6%** (final) | Bank deducts at source |
| Interest from MFI/rural cooperatives (natural person) | **Exempt** up to Rs 25,000 | Exempt income |
| Bank interest (entities) | **15%** | Bank deducts at source |
| Interest on debenture/bond (natural person) | **6%** (final) | Issuer deducts |
| Interest on debenture/bond (entity) | **15%** | Issuer deducts |
| Interest on loan to others | **15%** | If lender is identified |
| Interest to non-resident | **15%** | Unless treaty reduces rate |

### Dividend Payments (Section 61)

| Payment Type | Rate |
|-------------|------|
| Cash dividend | **5%** |
| Bonus shares (stock dividend) | **0%** (no TDS) |
| Dividend to non-resident | **5%** (or treaty rate) |

### Other TDS Rates

| Payment Type | Rate |
|-------------|------|
| Insurance commission | **5%** |
| Commission (general) | **5%** |
| Royalty | **15%** |
| Lottery/gambling winnings | **25%** |
| Sale of unlisted shares | **5-10%** (by holding period) |

## TDS Deposit (Kar Jama Garnu)

### Deadlines

| Deductor Type | Deposit Deadline |
|--------------|-----------------|
| Government offices | By 7th of following month |
| Private employers (electronic) | By 15th of following month |
| Private employers (manual) | By 7th of following month |
| Banks (on interest) | Monthly (by 15th) |

### Payment Methods

1. **Online**: Through IRD taxpayer portal with e-banking
2. **Bank counter**: At IRD-authorized banks with TDS payment form
3. **Revenue deposit slip (Kar Jama Prativedan)**: At designated bank branches

### Late Deposit Penalties

| Delay | Penalty |
|-------|---------|
| Up to 30 days | 10% of TDS amount |
| 31-90 days | 25% of TDS amount |
| Beyond 90 days | 50% of TDS amount + interest at 15% per annum |

## TDS Certificate (TDS Praman Patra)

### Requirements

- Must be issued to the deductee (employee, vendor, etc.)
- **Deadline**: Within 15 days after the end of the fiscal year (Ashar 30 + 15 days)
- For employees leaving mid-year: Within 15 days of the last working day
- **Format**: As prescribed by IRD (Form 49A for salary)

### Content

| Field | Description |
|-------|-------------|
| Deductor details | Name, PAN, address |
| Deductee details | Name, PAN, address |
| Assessment year | AY for which TDS was deducted |
| Gross amount | Total payment made |
| TDS amount | Tax deducted |
| Period | Months covered |

### Reconciliation

At year-end, the employer must:

1. Reconcile monthly TDS deductions with total annual tax
2. Adjust for any short/excess deduction
3. Issue final TDS certificate with correct annual amount
4. File annual TDS return with IRD

## Annual TDS Return (Varshik TDS Fhirta)

### Filing

- **Who**: Every TDS deductor (employer, tenant, bank, etc.)
- **Deadline**: 3 months after fiscal year end (Ashwin 30 / mid-October)
- **Form**: Prescribed by IRD (currently online filing through portal)
- **Content**: Details of all deductees, amounts paid, TDS deducted

### Components

1. Summary of TDS deducted and deposited
2. List of all deductees with PAN, amounts, TDS
3. Reconciliation of TDS deposited vs. TDS deducted
4. TDS certificates issued

## Special TDS Scenarios

### Salary to Non-Resident

- Taxed as employment income at progressive slabs
- If not PAN-registered in Nepal, flat 25% TDS
- Check DTAA for possible rate reduction

### Multiple Payers

- Each payer deducts TDS independently
- No coordination mechanism between payers
- Employee must reconcile in annual return

### Zero TDS

- If employee's annual salary falls below taxable threshold
- Employee must submit declaration to employer
- Employer documents and skips TDS

### Contractor Without PAN

- Additional penalty rate applies (typically surcharge)
- Encourage PAN registration for compliance

## Record Keeping

### Employer Must Maintain

| Record | Retention Period |
|--------|-----------------|
| Salary register | 6 years from FY end |
| TDS deduction register | 6 years from FY end |
| TDS deposit receipts | 6 years from FY end |
| TDS certificates issued | 6 years from FY end |
| Employee deduction declarations | 6 years from FY end |
| Annual TDS return copy | 6 years from FY end |

## Common Errors

1. **Using wrong slab**: Applying unmarried slabs to married employees
2. **Not annualizing**: Deducting TDS on monthly income without annualizing
3. **Missing bonus**: Forgetting to include bonus in annual estimate
4. **Late deposit**: Depositing TDS after the 15th deadline
5. **Not issuing certificates**: Failing to provide TDS certificates to employees
6. **Incorrect PAN**: Using wrong PAN of employee in TDS filing
7. **Ignoring non-cash benefits**: Not valuing perquisites (housing, vehicle) for TDS

## References

- Income Tax Act 2058, Sections 56-66
- Income Tax Rules 2059
- Finance Act (annual) for current rates
- IRD TDS circular (annual compilation)
- IRD portal for forms and online filing
