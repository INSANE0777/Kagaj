# Simplified Income Tax Return — Computation Sheet (Companies)

This worksheet provides a simplified computation of taxable income and tax liability for companies under the Income Tax Act 2058.

---

## Company Information

| Field | Value |
|-------|-------|
| **Company Name** | {{company.name}} |
| **PAN** | {{company.pan}} |
| **Fiscal Year** | {{fiscal_year.bs}} (AD: {{fiscal_year.ad_start}} to {{fiscal_year.ad_end}}) |
| **Filing Date** | {{filing_date}} |

---

## Part A: Computation of Taxable Income

### Step 1: Net Profit as per Financial Statements

| | Amount (NPR) |
|---|---|
| Net profit before tax (as per P&L statement) | {{net_profit_before_tax}} |

---

### Step 2: Add Back Non-Allowable Expenses

Add back expenses that are not deductible under the Income Tax Act.

| Item | Amount (NPR) | Reference |
|---|---|---|
| Depreciation charged (per books) | {{depreciation_books}} | Replace with tax depreciation |
| Entertainment expense (excess over limit) | {{entertainment_excess}} | Sec 30(2)(ga) |
| Donation (excess over 5% of taxable income) | {{donation_excess}} | Sec 30(2)(gha) |
| Personal/family expenses | {{personal_expenses}} | Sec 30(2)(ka) |
| Penalty and fines (non-deductible) | {{penalties}} | Sec 30(2)(kha) |
| Interest on late tax (non-deductible) | {{interest_tax}} | Sec 30(2)(kha) |
| Salary without TDS deduction | {{salary_no_tds}} | Sec 14 |
| Payments to contractors without TDS | {{contractor_no_tds}} | Sec 14 |
| Rent without TDS deduction | {{rent_no_tds}} | Sec 14 |
| Other non-allowable expenses | {{other_non_allowable}} | |
| **Total Add Back** | **{{total_add_back}}** | |

---

### Step 3: Deduct Non-Taxable Income

| Item | Amount (NPR) | Reference |
|---|---|---|
| Dividend received (from domestic company) | {{dividend_income}} | Sec 38 |
| Capital gain on listed shares (if exempt) | {{capital_gain_exempt}} | Sec 18 |
| Interest on government bonds | {{govt_bond_interest}} | Sec 38 |
| Foreign income (if exempt under DTAA) | {{foreign_income_exempt}} | Sec 24-26 |
| Other exempt income | {{other_exempt}} | Sec 38-41 |
| **Total Deductions** | **{{total_deductions}}** | |

---

### Step 4: Add Additional Taxable Income

| Item | Amount (NPR) | Reference |
|---|---|---|
| Capital gains (taxable portion) | {{capital_gains_taxable}} | Sec 18-23 |
| Foreign income (taxable) | {{foreign_income_taxable}} | Sec 24-26 |
| Other income not in P&L | {{other_income}} | |
| **Total Additional Income** | **{{total_additional}}** | |

---

### Step 5: Allowable Depreciation (Tax Basis)

| Asset Category | WDV (NPR) | Rate (%) | Depreciation (NPR) |
|---|---|---|---|
| Building | {{building_wdv}} | 5 | {{building_dep}} |
| Furniture and fittings | {{furniture_wdv}} | 10 | {{furniture_dep}} |
| Motor vehicle | {{vehicle_wdv}} | 10 | {{vehicle_dep}} |
| Computer and equipment | {{computer_wdv}} | 25 | {{computer_dep}} |
| Intangible assets | {{intangible_wdv}} | 20 | {{intangible_dep}} |
| Other assets | {{other_wdv}} | {{other_rate}} | {{other_dep}} |
| **Total Tax Depreciation** | | | **{{total_tax_depreciation}}** |

*Note: Depreciation under ITA 2058 Sec 15-16 is on straight-line basis, applied to the written-down value at the start of the year.*

---

### Step 6: Taxable Income

| | Amount (NPR) |
|---|---|
| Net profit as per books | {{net_profit_before_tax}} |
| (+) Add back non-allowable expenses | {{total_add_back}} |
| (-) Deduct non-taxable income | {{total_deductions}} |
| (+) Add additional taxable income | {{total_additional}} |
| (-) Book depreciation | ({{depreciation_books}}) |
| (-) Tax depreciation (Step 5) | ({{total_tax_depreciation}}) |
| **Taxable Income** | **{{taxable_income}}** |

---

## Part B: Computation of Tax Liability

### Step 7: Corporate Tax

| | Amount (NPR) |
|---|---|
| Taxable income | {{taxable_income}} |
| Corporate tax rate | {{tax_rate}}% |
| **Corporate Tax** | **{{corporate_tax}}** |

**Applicable Tax Rates (per Finance Act):**
| Category | Rate |
|---|---|
| General companies | 25% |
| Special industries (banking, insurance) | 30% |
| Special economic zone (first 5 years) | 0% |
| IT/ITeS companies | 15% (if eligible) |

---

### Step 8: Advance Tax Credits

| Item | Amount (NPR) | Reference |
|---|---|---|
| TDS on salary (Section 89) | {{tds_salary}} | Monthly TDS certificates |
| TDS on rent | {{tds_rent}} | Sec 50 |
| TDS on services | {{tds_services}} | Sec 50 |
| TDS on interest | {{tds_interest}} | Sec 50 |
| TDS on contract payments | {{tds_contracts}} | Sec 50 |
| Advance tax paid (Section 88) | {{advance_tax}} | Quarterly installments |
| Foreign tax credit (Section 44) | {{foreign_tax_credit}} | Sec 44-47 |
| **Total Tax Credits** | **{{total_tax_credits}}** | |

---

### Step 9: Final Tax Liability

| | Amount (NPR) |
|---|---|
| Corporate tax | {{corporate_tax}} |
| (-) Tax credits | ({{total_tax_credits}}) |
| **Tax Payable** | **{{tax_payable}}** |

---

## Part C: Additional Computations

### Minimum Tax (Section 10)

| | Amount (NPR) |
|---|---|
| Total turnover/revenue | {{total_revenue}} |
| Minimum tax rate (1%) | |
| Minimum tax amount | {{minimum_tax}} |

*If the tax payable is less than the minimum tax (1% of turnover), the minimum tax applies.*

---

### Tax Payment Schedule

| Installment | Due Date | Amount (NPR) | Status |
|---|---|---|---|
| Q1 (Poush end / mid-January) | {{q1_date}} | {{q1_amount}} | {{q1_status}} |
| Q2 (Chaitra end / mid-April) | {{q2_date}} | {{q2_amount}} | {{q2_status}} |
| Q3 (Ashad end / mid-July) | {{q3_date}} | {{q3_amount}} | {{q3_status}} |
| Q4 (Ashwin end / mid-October) | {{q4_date}} | {{q4_amount}} | {{q4_status}} |
| Final (with return filing) | {{final_date}} | {{final_amount}} | {{final_status}} |

---

## Part D: Filing Information

### Filing Deadlines

| Filing Type | Deadline | Reference |
|---|---|---|
| Income tax return | 3 months from FY end (Ashwin end / mid-Oct) | ITA 2058, Sec 58 |
| Audit report submission | With the return | ITA 2058, Sec 58 |
| TDS annual statement | 3 months from FY end | ITA 2058, Sec 92 |
| Advance tax installments | Quarterly (Poush, Chaitra, Ashad, Ashwin) | ITA 2058, Sec 88 |

### Required Attachments

- [ ] Audited financial statements
- [ ] Tax computation sheet (this document)
- [ ] TDS certificates and annual summary
- [ ] Depreciation schedule
- [ ] Related party transaction details
- [ ] Foreign income details (if applicable)
- [ ] Tax credit certificates
- [ ] Advance tax payment receipts
- [ ] Board resolution approving the return

---

## Notes

1. All amounts should be in Nepali Rupees (NPR) rounded to the nearest whole number
2. Tax depreciation differs from book depreciation — use the rates specified in ITA 2058 Sec 15-16
3. TDS deducted by the company on payments must be deposited within 15 days of the following month
4. PAN must be valid and active for the filing period
5. E-filing is available through the IRD portal: https://efiling.ird.gov.np

---

*This computation sheet is simplified for illustration. Consult a qualified CA for complex tax situations. Always use the latest Finance Act rates and IRD circulars.*
