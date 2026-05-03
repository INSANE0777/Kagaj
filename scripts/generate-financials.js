#!/usr/bin/env node

/**
 * Generates NFRS financial statements from journal entries.
 *
 * Usage:
 *   node scripts/generate-financials.js [--journal <path>] [--output <dir>]
 *
 * Input: data/journal-entries.json (array of { date, account_code, debit, credit, narration })
 * Output: Balance Sheet, P&L, Cash Flow in markdown
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DEFAULT_JOURNAL = path.join(ROOT, "data", "journal-entries.json");
const DEFAULT_OUTPUT = path.join(ROOT, "output");

function loadJSON(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error("Error: file not found: " + filePath);
    process.exit(1);
  }
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

function loadCompany() {
  const p = path.join(ROOT, "company.json");
  if (!fs.existsSync(p)) {
    const ex = path.join(ROOT, "company.example.json");
    if (fs.existsSync(ex)) {
      console.error("Warning: using company.example.json (create company.json with your details)");
      return loadJSON(ex);
    }
    console.error("Error: company.json not found. Copy company.example.json and fill in your details.");
    process.exit(1);
  }
  return loadJSON(p);
}

function loadChartOfAccounts() {
  return loadJSON(path.join(ROOT, "data", "chart-of-accounts.json"));
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--journal" && argv[i + 1]) { args.journal = argv[++i]; }
    if (argv[i] === "--output" && argv[i + 1]) { args.output = argv[++i]; }
  }
  return args;
}

function buildTrialBalance(entries) {
  const balances = {};
  for (const entry of entries) {
    const code = entry.account_code;
    if (!balances[code]) balances[code] = { debit: 0, credit: 0 };
    balances[code].debit += Number(entry.debit || 0);
    balances[code].credit += Number(entry.credit || 0);
  }
  return balances;
}

function formatNPR(amount) {
  return "NPR " + amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function generateBalanceSheet(company, chart, balances) {
  const coaMap = {};
  for (const acc of chart.flat) coaMap[acc.code] = acc;

  const getBalance = (code) => {
    const b = balances[code] || { debit: 0, credit: 0 };
    const acc = coaMap[code];
    if (!acc) return 0;
    if (acc.type === "asset" || acc.type === "contra_asset") return b.debit - b.credit;
    return b.credit - b.debit;
  };

  // Build groups: parent_code -> children, and identify contra accounts
  const childrenOf = {};
  for (const acc of chart.flat) {
    if (acc.parent_code) {
      if (!childrenOf[acc.parent_code]) childrenOf[acc.parent_code] = [];
      childrenOf[acc.parent_code].push(acc);
    }
  }

  // Track which codes have been rendered as children of a parent
  const rendered = new Set();

  let bs = `# Balance Sheet (ब्यालेन्स शीट)\n\n`;
  bs += `**${company.company_name_english || company.name}**\n`;
  bs += `PAN: ${company.pan_number || "N/A"}\n`;
  bs += `As at Ashar end ${company.fiscal_year?.year_bs || "2082"}\n\n`;

  bs += `## Assets\n\n`;
  bs += `| Code | Account | Amount |\n|------|---------|--------|\n`;
  let totalAssets = 0;

  for (const acc of chart.flat) {
    if (acc.class !== 1 && acc.class !== 2) continue;
    if (rendered.has(acc.code)) continue;

    const children = childrenOf[acc.code] || [];
    const hasContra = children.some(c => c.type === "contra_asset");

    if (hasContra && children.length > 0) {
      // Render parent with gross, contra deductions, and net
      let grossTotal = 0;
      let contraTotal = 0;

      // Show parent header line with gross subtotal
      const regularChildren = children.filter(c => c.type !== "contra_asset");
      const contraChildren = children.filter(c => c.type === "contra_asset");

      for (const child of regularChildren) {
        const bal = getBalance(child.code);
        if (Math.abs(bal) > 0.01) {
          bs += `| ${child.code} | ${child.name_english} | ${formatNPR(bal)} |\n`;
          grossTotal += bal;
          rendered.add(child.code);
        }
      }

      if (Math.abs(grossTotal) > 0.01) {
        bs += `| | **Gross ${acc.name_english}** | **${formatNPR(grossTotal)}** |\n`;
      }

      for (const child of contraChildren) {
        const bal = getBalance(child.code);
        if (Math.abs(bal) > 0.01) {
          // contra_asset: debit - credit yields negative (credit > debit for accumulated depr.)
          // Display as deduction in parentheses using absolute value
          const absBal = Math.abs(bal);
          bs += `| ${child.code} | Less: ${child.name_english} | (${formatNPR(absBal)}) |\n`;
          contraTotal += absBal;
          rendered.add(child.code);
        }
      }

      const net = grossTotal - contraTotal;
      if (Math.abs(net) > 0.01) {
        bs += `| | **Net ${acc.name_english}** | **${formatNPR(net)}** |\n`;
        totalAssets += net;
      }
    } else if (children.length > 0) {
      // Parent with no contra children - render children normally, sum as parent total
      let parentTotal = 0;
      for (const child of children) {
        const bal = getBalance(child.code);
        if (Math.abs(bal) > 0.01) {
          bs += `| ${child.code} | ${child.name_english} | ${formatNPR(bal)} |\n`;
          parentTotal += bal;
          rendered.add(child.code);
        }
      }
      if (acc.parent_code === null && Math.abs(parentTotal) > 0.01) {
        bs += `| | **${acc.name_english}** | **${formatNPR(parentTotal)}** |\n`;
      }
      totalAssets += parentTotal;
    } else {
      // Leaf account with no children
      const bal = getBalance(acc.code);
      if (Math.abs(bal) > 0.01) {
        bs += `| ${acc.code} | ${acc.name_english} | ${formatNPR(bal)} |\n`;
        totalAssets += bal;
      }
    }
  }
  bs += `| | **Total Assets** | **${formatNPR(totalAssets)}** |\n\n`;

  bs += `## Equity and Liabilities\n\n`;
  bs += `| Code | Account | Amount |\n|------|---------|--------|\n`;
  let totalEqLiab = 0;
  for (const acc of chart.flat) {
    if (acc.class >= 3 && acc.class <= 5) {
      const bal = getBalance(acc.code);
      if (Math.abs(bal) > 0.01) {
        bs += `| ${acc.code} | ${acc.name_english} | ${formatNPR(bal)} |\n`;
        totalEqLiab += bal;
      }
    }
  }
  bs += `| | **Total Equity & Liabilities** | **${formatNPR(totalEqLiab)}** |\n`;

  return bs;
}

function generateProfitLoss(company, chart, balances) {
  const coaMap = {};
  for (const acc of chart.flat) coaMap[acc.code] = acc;

  const INCOME_TAX_CODE = "8250";

  const getBalance = (code) => {
    const b = balances[code] || { debit: 0, credit: 0 };
    const acc = coaMap[code];
    if (!acc) return 0;
    if (acc.type === "revenue") return b.credit - b.debit;
    if (acc.type === "expense") return b.debit - b.credit;
    return 0;
  };

  let pl = `# Profit & Loss Statement (नाफा नोक्सान)\n\n`;
  pl += `**${company.company_name_english || company.name}**\n`;
  pl += `For the year ended Ashar end ${company.fiscal_year?.year_bs || "2082"}\n\n`;

  let totalRevenue = 0;
  let totalExpenses = 0;
  let incomeTax = 0;

  // Revenue section
  pl += `## Revenue\n\n`;
  pl += `| Code | Account | Amount |\n|------|---------|--------|\n`;
  for (const acc of chart.flat) {
    if (acc.class === 6 || (acc.class === 8 && acc.type === "revenue")) {
      const bal = getBalance(acc.code);
      if (Math.abs(bal) > 0.01) {
        pl += `| ${acc.code} | ${acc.name_english} | ${formatNPR(bal)} |\n`;
        totalRevenue += bal;
      }
    }
  }
  pl += `| | **Total Revenue** | **${formatNPR(totalRevenue)}** |\n\n`;

  // Operating expenses (excluding income tax)
  pl += `## Expenses\n\n`;
  pl += `| Code | Account | Amount |\n|------|---------|--------|\n`;
  for (const acc of chart.flat) {
    if (acc.code === INCOME_TAX_CODE) continue; // handled separately below
    if (acc.class === 7 || (acc.class === 8 && acc.type === "expense")) {
      const bal = getBalance(acc.code);
      if (Math.abs(bal) > 0.01) {
        pl += `| ${acc.code} | ${acc.name_english} | ${formatNPR(bal)} |\n`;
        totalExpenses += bal;
      }
    }
  }
  pl += `| | **Total Expenses** | **${formatNPR(totalExpenses)}** |\n\n`;

  const profitBeforeTax = totalRevenue - totalExpenses;
  pl += `## Profit Before Tax: **${formatNPR(Math.abs(profitBeforeTax))}**\n\n`;

  // Income Tax section (after PBT)
  incomeTax = getBalance(INCOME_TAX_CODE);
  if (Math.abs(incomeTax) > 0.01) {
    pl += `## Income Tax\n\n`;
    pl += `| Code | Account | Amount |\n|------|---------|--------|\n`;
    pl += `| ${INCOME_TAX_CODE} | Income Tax Expense | ${formatNPR(incomeTax)} |\n`;
    pl += `| | **Total Income Tax** | **${formatNPR(incomeTax)}** |\n\n`;
  }

  const profitAfterTax = profitBeforeTax - incomeTax;
  pl += `## Net ${profitAfterTax >= 0 ? "Profit" : "Loss"}: **${formatNPR(Math.abs(profitAfterTax))}**\n`;

  return pl;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const journalPath = args.journal || DEFAULT_JOURNAL;
  const outputDir = args.output || DEFAULT_OUTPUT;

  if (!fs.existsSync(journalPath)) {
    console.error(`Error: Journal not found at ${journalPath}`);
    console.error("Create data/journal-entries.json with your accounting entries.");
    console.error('Format: [{ "date": "2025-07-16", "account_code": "6110", "debit": 0, "credit": 100000, "narration": "Sales" }]');
    process.exit(1);
  }

  const company = loadCompany();
  const chart = loadChartOfAccounts();
  const entries = loadJSON(journalPath);
  const balances = buildTrialBalance(entries);

  fs.mkdirSync(outputDir, { recursive: true });

  const bs = generateBalanceSheet(company, chart, balances);
  const pl = generateProfitLoss(company, chart, balances);

  const bsPath = path.join(outputDir, "balance-sheet.md");
  const plPath = path.join(outputDir, "profit-and-loss.md");

  fs.writeFileSync(bsPath, bs);
  fs.writeFileSync(plPath, pl);

  console.log("Generated: " + bsPath);
  console.log("Generated: " + plPath);
}

if (require.main === module) {
  main();
}
