<h1 align="center">Kagaj (कागज)</h1>

<p align="center">
  <b>AI agent skills for Nepali accounting, tax, and compliance.</b>
</p>

<p align="center">
  <i>Because someone had to automate Nepal's paperwork too.</i>
</p>

---

## What is Kagaj?

**Kagaj is a collection of skills for AI agents (Claude Code, Cursor, Codex, Cline, Aider, etc.) specialized in Nepali accounting, taxation, auditing, and personal tax compliance.**

Each skill turns your agent into an expert copilot for a specific domain: accounting (NFRS, VAT, TDS, PAN, annual closing), tax auditing (IRD audit simulation), statutory auditing (NCA Act 2053), and personal tax (income tax slabs, capital gains, property tax).

Skills are markdown files. They work with any agent or tool that can read files.

---

## The 4 Skills

| Skill | Role | What it does |
|-------|------|-------------|
| **`accountant`** | Accountant (लेखापाल) | NFRS bookkeeping, PAN, VAT (13%), TDS withholding, depreciation, annual closing (Shrawan-Ashar), financial statements, VAT returns |
| **`tax-auditor`** | Tax Auditor (कर परीक्षक) | IRD audit simulation on 6 axes, redressment calculations with legal basis, penalty estimation |
| **`statutory-auditor`** | Statutory Auditor (नियमित परीक्षक) | Audit under NCA Act 2053, NFRS compliance, balance sheet/P&L verification, audit opinion |
| **`tax-advisor`** | Tax Advisor (कर सल्लाहकार) | Personal income tax, salary TDS, capital gains (NEPSE), rental income, remittance tax, property tax |

---

## Quick Start

### Option 1: Universal Installer (Recommended)

```bash
bash install.sh          # Auto-detect platform
bash install.sh claude   # For Claude Code
bash install.sh cursor   # For Cursor
bash install.sh cline    # For Cline
bash install.sh codex    # For Codex (OpenAI)
bash install.sh windsurf # For Windsurf
bash install.sh aider    # For Aider
```

### Option 2: Platform-Specific Setup

| Platform | How to Install |
|----------|---------------|
| **Claude Code** | Copy skill dirs to `~/.claude/skills/kagaj-*/`. Auto-discovered via SKILL.md. |
| **Cursor** | `.cursorrules` file is included. Copy to project root or `~/.cursor/rules/`. |
| **Codex** | `AGENTS.md` file is included. Copy to project root. |
| **Cline** | Copy `.cursorrules` to `.clinerules` in project root. |
| **Windsurf** | Copy to `~/.windsurf/rules/kagaj.rules`. |
| **Aider** | `.aider.conf.yml` is included. Copy to project root. |

### Option 3: Install via GitHub

Paste into your AI agent:

```
Install all skills from this Kagaj repo
Run setup for my Nepali business
```

### Option 2: Manual Installation

```bash
git clone <repo-url> kagaj
cd kagaj
npm install
cp company.example.json company.json
# Edit company.json with your business details
```

Copy skill directories to your agent's skills folder:
- **Claude Code:** `~/.claude/skills/`
- **Cursor:** `~/.cursor/skills/`
- **Cline:** `~/.cline/skills/`

---

## Usage Examples

```
> My company has NPR 60 lakh annual sales. Should we register for VAT?
> Calculate income tax for an unmarried employee earning NPR 12 lakh/year.
> Simulate an IRD audit focusing on TDS compliance.
> I sold NEPSE shares for profit. What's my capital gains tax?
> Prepare the annual closing for my company for FY 2082/83.
> Calculate depreciation for a vehicle worth NPR 30 lakh.
> My tenant pays NPR 30,000/month rent. How much TDS should they deduct?
```

---

## Project Structure

```
kagaj/
├── accountant/SKILL.md          # Accountant skill
├── tax-auditor/SKILL.md         # Tax auditor skill
├── statutory-auditor/SKILL.md   # Statutory auditor skill
├── tax-advisor/SKILL.md         # Personal tax skill
├── data/
│   ├── chart-of-accounts.json   # NAS/NFRS chart of accounts
│   ├── tax-rates.json           # Current tax rates (FY 2082/83)
│   ├── fiscal-calendar.json     # Nepali fiscal year deadlines
│   └── sources.json             # Official data sources
├── scripts/
│   ├── calc.js                  # Tax calculator (income tax, VAT, TDS, depreciation, capital gains)
│   ├── generate-financials.js   # Balance Sheet, P&L generation
│   ├── generate-vat-return.js   # VAT return summary
│   └── generate-tds-report.js   # TDS withholding report
├── templates/                   # Document templates (HTML/Markdown)
├── integrations/                # Bank statement parser (Nabil, NIC Asia, Global IME, Everest)
└── evals/                       # Skill evaluation framework
```

---

## Tax Calculator (calc.js)

```bash
# Individual income tax
node scripts/calc.js income-tax --income 1200000 --status unmarried

# Corporate tax
node scripts/calc.js corporate-tax --profit 5000000 --rate 25

# VAT
node scripts/calc.js vat --output 130000 --input 50000

# TDS
node scripts/calc.js tds --amount 100000 --category rent

# Depreciation
node scripts/calc.js depreciation --value 3000000 --rate 15 --years 5

# Capital gains
node scripts/calc.js capital-gains --cost 500000 --sale 700000 --type listed
```

---

## Annual Closing Workflow

Run the complete annual closing:

```bash
npm run closing
```

This generates:
1. Financial statements (Balance Sheet, P&L)
2. VAT return summary
3. TDS withholding report

---

## Nepal Tax Reference

| System | Details |
|--------|---------|
| **Fiscal Year** | Shrawan 1 to Ashar end (mid-July to mid-July) |
| **PAN** | 9-digit Permanent Account Number from IRD |
| **VAT** | 13% standard rate, NPR 50 lakh threshold, monthly returns |
| **Income Tax (Companies)** | 25% general, 20% banks/FIs, 30% insurance |
| **Income Tax (Individuals)** | 1-36% progressive (unmarried: 4L/5L/7L/20L slabs) |
| **TDS** | Salary 1-36%, Rent 10%, Professional 15%, Dividends 5% |
| **Capital Gains** | Listed shares 5%, Unlisted 5-10%, Property 5% |
| **NFRS** | Nepal Financial Reporting Standards (aligned with IFRS) |

---

## Evals

Each skill is evaluated with and without the SKILL.md to measure accuracy improvement.

```bash
# Run all evals
uv run --project evals python evals/run_evals.py

# Single skill
uv run --project evals python evals/run_evals.py --skill accountant

# View results
python evals/generate_review.py evals-workspace/iteration-<id>/
```

---

## Legal Disclaimer

**These skills do not replace a licensed Chartered Accountant registered with ICAN, a tax practitioner, or a legal advisor.** They are decision-support and preparation tools. For complex situations (IRD disputes, tax planning, restructuring), consult a professional.

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

---

## License

MIT

---

<p align="center">
  <i>कागज, कागज — सबै ठाउँमा कागज!</i>
  <br>
  — Everyone in Nepal, always
</p>
