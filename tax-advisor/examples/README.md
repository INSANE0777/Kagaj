# Tax Advisor Examples

Example scenarios for testing and validating the Kagaj tax-advisor. Each file contains a complete taxpayer profile with income, deductions, tax computation, and filing instructions.

## Example Scenarios

| File | Scenario | Complexity |
|------|----------|------------|
| `salary-only.json` | Salaried employee, NPR 8L/year, unmarried | Low |
| `multiple-sources.json` | Salary + rental + investment income, married | Medium |
| `capital-gains-nepse.json` | NEPSE share sales, bonus shares, rights shares | Medium |
| `nrn-income.json` | Non-resident Nepali with Nepal rental + bank deposits | High |

## How to Use

### 1. Validate Tax Computation

Load an example and verify that the tax-advisor produces the same `total_tax_liability` and `balance_payable` values shown in the `tax_computation` section.

```
Input: taxpayer profile + income + deductions
Expected output: matches tax_computation in the example
```

### 2. Test Edge Cases

Each example covers specific edge cases:

- **salary-only.json**: Simplest case. Tests slab calculation and deduction claims.
- **multiple-sources.json**: Tests income aggregation across heads, married slab benefit, and TDS reconciliation across multiple payers.
- **capital-gains-nepse.json**: Tests bonus shares (zero cost basis), rights shares (issue price cost), and broker TDS reconciliation.
- **nrn-income.json**: Tests non-resident status, foreign employment exemption, limited deduction eligibility, and final withholding on interest.

### 3. Modify for New Scenarios

Use existing examples as templates. Common modifications:

- Change `status` from "unmarried" to "married" to test slab difference
- Change `residential_status` to "non-resident" to test scope of income
- Add or remove income heads to test single-source vs. multi-source
- Adjust deduction amounts to test limits (NPR 40,000 for life insurance, etc.)

## JSON Structure

Every example follows this structure:

```
{
  "scenario": "Brief description",
  "description": "Detailed explanation",
  "taxpayer": { ... },          // Identity and status
  "income": { ... },            // All income heads
  "deductions": { ... },        // Claimed deductions
  "tax_computation": { ... },   // Expected computation result
  "filing": { ... },            // Filing requirements
  "notes": [ ... ],             // Explanatory notes
  "metadata": { ... }           // FY, currency, purpose
}
```

## Taxpayer Profile (taxpayer.example.json)

The main `taxpayer.example.json` in the parent directory provides a comprehensive example combining all income types. It is the most complete reference profile and can be used as a default test case.

## Currency

All amounts are in Nepali Rupees (NPR) unless otherwise noted. The NRN example includes QAR (Qatari Riyal) for foreign employment income with NPR equivalent.

## Fiscal Year

Examples are set in FY 2081/82 (July 2024 - July 2025). Tax slabs and rates reflect the Finance Act for that year. Update rates and thresholds when a new Finance Act is published.

## Source References

For authoritative tax rates and rules, see:

- `references/income-tax-mechanism.md` -- Slabs and rates
- `references/deductions-credits.md` -- Deduction limits
- `references/capital-gains.md` -- Capital gains rates
- `references/special-cases.md` -- Non-resident, NRN, foreign employment
- `references/tds-mechanism.md` -- TDS rates and procedures
- `references/filing-workflow.md` -- Filing process
- `references/official-sources.md` -- Legislation and IRD portal
