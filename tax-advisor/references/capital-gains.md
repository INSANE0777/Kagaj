# Capital Gains Taxation

Reference for Kagaj tax-advisor. Covers taxation of gains from sale of shares, securities, and real property under the Income Tax Act 2058.

## Overview

Capital gains (Punji Labh) arise when an asset is sold for more than its acquisition cost. Nepal taxes capital gains under Section 40-46 of the Income Tax Act 2058.

### Key Definitions

| Term | Nepali | Meaning |
|------|--------|---------|
| Capital Asset | Punji Sampati | Shares, securities, land, building, goodwill |
| Cost of Acquisition | Prapti Lagat | Purchase price + acquisition expenses |
| Capital Gain | Punji Labh | Sale price - Cost of acquisition - Expenses of sale |
| Holding Period | Rakhan Avadhi | Time between acquisition and sale |

## Listed Shares (Suchikrit Sampaati)

Shares listed on the Nepal Stock Exchange (NEPSE) and traded through licensed brokers.

### Tax Rate

- **Natural persons: 5%** (>365 days) or **7.5%** (<365 days) on the gross gain
- **Entities: 10% flat rate** on the gross gain, regardless of holding period
- No deductions allowed from the gain (no indexation, no holding period adjustment)
- Effective: Finance Act provisions (subject to annual confirmation)

### Withholding Mechanism

TDS is deducted at source by the broker:

1. Broker calculates gain at the time of sale settlement
2. Broker deducts 5% TDS on the gross gain (natural person) / 10% (entity)
3. TDS is deposited with IRD on the seller's behalf
4. Broker issues TDS certificate to the seller
5. Seller reports the gain in annual return, claims TDS credit

### Calculation

```
Capital Gain = Sale Price - Purchase Price

Note: Purchase price uses weighted average cost if shares bought at different times.

Tax = Capital Gain x 5%

Example:
  Buy: 1,000 shares at NPR 200 = NPR 200,000
  Sell: 1,000 shares at NPR 350 = NPR 350,000
  Gain: NPR 150,000
  Tax: NPR 150,000 x 5% = NPR 7,500
```

### Bonus Shares and Rights Shares

| Type | Cost Basis |
|------|-----------|
| **Bonus shares** | Cost = NPR 0 (zero acquisition cost) |
| **Rights shares** | Cost = Issue price paid |

If bonus shares are sold at NPR 300:
```
Gain = NPR 300 - NPR 0 = NPR 300 per share
Tax = NPR 300 x 5% = NPR 15 per share
```

### IPO / FPO Shares

- **IPO shares**: Cost = Issue price (typically NPR 100 per share)
- **FPO shares**: Cost = FPO issue price
- Selling IPO shares at market price: Gain = Market price - IPO price

### Mutual Fund Units

- Treated as listed securities
- 5% tax on gain from sale/redemption
- TDS deducted by fund manager or broker

## Unlisted Shares (Asuchikrit Sampaati)

Shares of private limited companies, unlisted public companies, or shares traded outside NEPSE.

### Tax Rates

| Taxpayer | Tax Rate |
|----------|----------|
| Natural person | **10% flat** (no holding period tiers) |
| Entity (company) | **15% flat** (no holding period tiers) |

### Calculation

```
Capital Gain = Sale Price - Cost of Acquisition - Direct Sale Expenses

Tax = Capital Gain x Applicable Rate (10% natural person / 15% entity)

Example:
  Buy unlisted shares: NPR 500,000 (Jan 2080)
  Sell unlisted shares: NPR 800,000 (Mar 2082)
  Gain: NPR 300,000
  Tax (natural person): NPR 300,000 x 10% = NPR 30,000
  Tax (entity): NPR 300,000 x 15% = NPR 45,000
```

### Sale of Private Company Shares

- Valuation may be required if sale price is below fair market value
- IRD can use arm's-length pricing
- Share purchase agreement should clearly state price and terms

## Real Property (Bhu-Sampati)

Land and building (not including movable property).

### Tax Rate

- **Natural persons: 5%** (>5 years) or **7.5%** (<5 years) on the gain from sale of land and building
- **Entities: 1.5%** flat on the gain from sale of land and building
- Properties valued below Rs 10 lakh: exempt from CGT (not classified as NBCA)

### Calculation

```
Capital Gain = Sale Price - Purchase Price - Improvement Costs - Direct Sale Expenses

Tax = Capital Gain x applicable rate

Example (property held > 5 years):
  Bought land: NPR 3,000,000 (with registration costs of NPR 100,000)
  Sold land: NPR 5,000,000 (with broker fee of NPR 50,000)
  Cost: NPR 3,000,000 + NPR 100,000 = NPR 3,100,000
  Net proceeds: NPR 5,000,000 - NPR 50,000 = NPR 4,950,000
  Gain: NPR 4,950,000 - NPR 3,100,000 = NPR 1,850,000
  Tax (natural person >5yr): NPR 1,850,000 x 5% = NPR 92,500
  Tax (natural person <5yr): NPR 1,850,000 x 7.5% = NPR 138,750
  Tax (entity): NPR 1,850,000 x 1.5% = NPR 27,750
```

### Property Registration

- Land Revenue Office (Malpot) requires proof of tax payment for registration
- CGT must be paid before or at the time of property transfer
- Seller and buyer must both be present or represented by power of attorney

## Other Capital Assets

| Asset Type | Tax Rate | Notes |
|-----------|----------|-------|
| Gold/silver | Slab rates | Added to total income |
| Goodwill | 5% | Business-related |
| Intellectual property | 5% | Patents, trademarks |
| Movable property (vehicle, etc.) | Slab rates | Generally added to business income |
| Shares (unlisted, natural person) | 10% flat | No holding period tiers |
| Shares (unlisted, entity) | 15% flat | No holding period tiers |

## Reporting Requirements

### For Share Sales

1. Broker provides consolidated annual statement of all trades
2. Broker issues TDS certificate for each transaction or aggregate
3. Taxpayer reports capital gains in annual return under "Income from Investment"
4. Net TDS credited against total tax liability

### For Property Sales

1. Self-declaration of gain in the tax return
2. Copy of sale deed (Rajinama) attached
3. Proof of original purchase price (deed, receipt)
4. CGT payment receipt attached

### For Unlisted Shares

1. Self-reported in annual return
2. Share purchase agreement as proof of transaction
3. Board resolution of the company (if applicable)
4. Valuation report (if requested by IRD)

## Losses

### Carry-Forward of Losses

- Capital losses can be offset against capital gains from the **same category**
- Listed share losses offset against listed share gains
- Business losses can be carried forward **indefinitely**; capital losses for up to **7 years**
- Cannot offset capital losses against salary or business income

## Common Issues and Pitfalls

1. **Not reporting NEPSE gains**: Even though TDS is deducted at source, the gain must be reported in the annual return
2. **Wrong cost basis**: Using face value instead of actual purchase price for listed shares
3. **Ignoring bonus share cost (zero)**: Forgetting that bonus shares have zero cost
4. **Property under-valuation**: IRD can assess at circle rate if declared value is significantly below market
5. **Missing TDS certificates**: Without certificates, TDS credit cannot be claimed

## Double Tax Avoidance Agreements (DTAA)

- Nepal has DTAAs with select countries
- Capital gains provisions vary by treaty
- Common treaty partners: India, China, South Korea, Norway, Thailand
- Consult the specific treaty for cross-border capital gains treatment

## References

- Income Tax Act 2058, Sections 40-46
- Finance Act (annual) for current rates
- NEPSE and CDS clearing rules
- Land Revenue Act for property transfer procedures
