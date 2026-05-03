# Income Tax Return Filing Workflow

Reference for Kagaj tax-advisor. Covers the end-to-end process for individual taxpayers in Nepal.

## Timeline

| Milestone | Deadline |
|-----------|----------|
| Fiscal Year ends | Ashar 30 (mid-July) |
| TDS certificate issuance | Within 15 days of FY end |
| Return filing deadline | 3 months after FY end (Ashwin 30 / mid-October) |
| Extended deadline (with penalty) | Up to Chaitra end (mid-March) |
| Assessment order | Within 60 days of filing (IRD may extend) |

## Step 1: Gather Documents (Dastavez Jodnu)

### Employment Income

- **Salary Certificate** from employer (monthly breakup, allowances, deductions)
- **TDS Certificate** (Form 49A or equivalent) -- shows tax deducted by employer
- **Provident Fund / CIT** contribution statements
- **Gratuity** settlement documents (if applicable)

### Rental Income

- **Rental agreement** (Kiraya Samjhauta)
- **Property tax receipts** (Malpot Rasid)
- **Maintenance expense records**
- **Bank statements** showing rent deposits

### Investment Income

- **Bank interest certificates** (Byaj Praman Patra) from each bank
- **Dividend statements** from companies / DMAT account
- **Capital gains statements** from NEPSE / broker
- **Bond / debenture** interest certificates

### Deduction Documents

- **Life insurance premium receipt** (Jeevan Beema Rasid)
- **Medical insurance premium receipt**
- **CIT / PF contribution slips**
- **Donation receipts** (Sahayog Rasid) -- must be from approved organizations

### Other

- **PAN card** copy
- **Citizenship certificate** (Nagarikta)
- **Marriage certificate** (if filing as married / joint)
- **Bank account details** for refund (if applicable)

## Step 2: Compute Total Income (Kul Aaya Ganana)

```
Income from Employment (Rojgari)
  Salary + Bonus + Allowances + Perquisites
  - Exempt allowances (see deductions-credits.md)

Income from Rental (Kiraya)
  Gross rent received
  - Property tax paid
  - Maintenance deduction (25% of net rent, or actual)

Income from Business (Vyapar)
  Gross revenue
  - Allowable business expenses
  - Depreciation

Income from Investment (Lagani)
  Interest income + Dividends + Capital gains

= TOTAL INCOME (Kul Aaya)
```

## Step 3: Apply Deductions (Katauti)

See `deductions-credits.md` for full list. Common deductions:

```
TOTAL INCOME
  - Life insurance premium (max NPR 40,000)
  - Medical insurance premium (max NPR 20,000)
  - CIT contribution (up to 1/3 of basic salary)
  - PF contribution (employee portion)
  - Donations (up to Rs 1,00,000 or 5% of adjusted taxable income)
  - Disability deduction (if applicable)

= ASSESSABLE INCOME (Mulyankan Yogy Aaya)
```

## Step 4: Calculate Tax (Kar Ganana)

Apply progressive slabs from `income-tax-mechanism.md`:

```
ASSESSABLE INCOME
  Apply slab rates → GROSS TAX LIABILITY

Deductions from tax:
  - Foreign tax credit (if applicable)
  - Tax rebates (if applicable)

= NET TAX LIABILITY
```

### Example Calculation (Unmarried, NPR 1,500,000 assessable)

| Slab | Income in Slab | Rate | Tax |
|------|---------------|------|-----|
| 1 | 500,000 | 1% | 5,000 |
| 2 | 200,000 | 10% | 20,000 |
| 3 | 300,000 | 20% | 60,000 |
| 4 | 500,000 | 30% | 150,000 |
| **Total** | **1,500,000** | | **235,000** |

## Step 5: Offset TDS and Advance Tax (TDS Set-off)

```
NET TAX LIABILITY
  - TDS deducted by employer (Form 49A)
  - TDS on rent (if deducted by payer)
  - TDS on professional fees
  - TDS on interest income
  - Advance tax paid (if any)

= TAX PAYABLE or REFUNDABLE (Kar Bhuktan / Firta)
```

## Step 6: Pay Balance Tax (Shesh Kar Tirnu)

### Payment Methods

1. **Online banking**: Through IRD-authorized banks (NIC Asia, Nabil, etc.)
2. **Bank counter**: Fill Kar Tirne Prativedan (tax payment form)
3. **IRD counter**: At Inland Revenue Office

### Payment Codes

| Code | Description |
|------|-------------|
| 101 | Income Tax - Salary |
| 102 | Income Tax - Business |
| 103 | Income Tax - Investment |
| 112 | Capital Gains Tax |

Keep the **payment receipt (Rasid)** safe -- required for filing.

## Step 7: File Return (Kar Fhirta Darta Garnu)

### Online Filing (Recommended)

1. Visit **ird.gov.np** -- Taxpayer Portal
2. Login with PAN and password
3. Select "File Return" for applicable assessment year
4. Enter income details in each head
5. Upload supporting documents
6. Submit and print acknowledgment

### Physical Filing

1. Obtain return form from IRD office or download from ird.gov.np
2. Fill all sections manually or typewritten
3. Attach copies of all supporting documents
4. Submit at the Inland Revenue Office (Malpot Karyalaya) where PAN is registered
5. Get stamped acknowledgment copy

### Forms

| Form | Purpose |
|------|---------|
| **Form 50** | Individual income tax return |
| **Form 51** | Return with salary income only |
| **Form 52** | Return with business income |
| **Form 53** | Return with rental income |
| **Form 54** | Capital gains return |

## Step 8: Assessment (Mulyankan)

### Self-Assessment

- The return filed by the taxpayer is considered self-assessment
- IRD may accept as-is or select for audit

### IRD Assessment

- **Desk assessment**: IRD reviews filed return, may request clarification
- **Audit assessment**: Detailed examination of records (within 5 years of assessment year)
- **Best judgment assessment**: If no return filed, IRD estimates based on available information

## Penalties (Jarimana)

| Violation | Penalty |
|-----------|---------|
| Late filing (after Ashwin 30) | Rs 1,200/year or 0.1% of tax liability |
| Non-filing | Rs 1,200/year or 0.1% + possible prosecution |
| Understatement of income (unknowing) | 50% of tax short-paid |
| Understatement of income (knowing) | 100% of tax evaded |
| Failure to maintain records | Rs 1,000 or 0.1% of inclusions |
| False declaration | Prosecution under Section 112 |

## Refund Process (Firta)

If TDS / advance tax exceeds tax liability:

1. Claim refund in the return filing
2. IRD processes refund within 90 days (typically)
3. Refund credited to bank account provided
4. Can be offset against next year's advance tax

## Tips for Taxpayers

- File even if income is below the taxable threshold (builds compliance record)
- Keep documents for **6 years** from the end of the assessment year
- Use a registered tax consultant (Karahikarta) for complex situations
- Check IRD portal regularly for updates to forms and deadlines
