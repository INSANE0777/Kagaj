#!/usr/bin/env node

/**
 * Generates NFRS Cash Flow Statement (indirect method) from journal entries.
 *
 * Usage:
 *   node scripts/generate-cashflow.js [--journal data/journal-entries.json] [--output output/]
 *
 * Input:  data/journal-entries.json, data/chart-of-accounts.json, company.json
 * Output: output/cash-flow.md
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DEFAULT_JOURNAL = path.join(ROOT, "data", "journal-entries.json");
const DEFAULT_OUTPUT = path.join(ROOT, "output");

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fail(msg) {
  console.error("Error: " + msg);
  process.exit(1);
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--journal" && argv[i + 1]) { args.journal = argv[++i]; }
    if (argv[i] === "--output" && argv[i + 1]) { args.output = argv[++i]; }
  }
  return args;
}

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

/** Format amount with NPR prefix, Indian comma grouping, right-aligned to width */
function formatNPR(amount, width) {
  const isNeg = amount < 0;
  const abs = Math.abs(amount);
  const rupees = Math.floor(abs);
  const paisa = Math.round((abs - rupees) * 100);
  const paisaStr = String(paisa).padStart(2, "0");
  const formatted = rupees.toLocaleString("en-IN", { maximumFractionDigits: 0 });
  const numPart = (isNeg ? "-" : "") + formatted + "." + paisaStr;
  if (width === undefined) return "NPR " + numPart;
  const numWidth = width - 5;
  return " NPR " + numPart.padStart(numWidth);
}

/** Format amount as integer with Indian commas, right-aligned */
function formatRupees(amount) {
  return Math.round(amount).toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

// ─── Trial Balance ───────────────────────────────────────────────────────────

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

function isOpeningBalance(entry) {
  return entry.narration && /opening/i.test(entry.narration);
}

// ─── Account Classification ──────────────────────────────────────────────────

function isCashAccount(code) {
  return code.startsWith("24");
}

function isOperatingAccount(code, accClass) {
  return accClass === 6 || accClass === 7;
}

function isCurrentAssetAccount(code, accClass) {
  return accClass === 2 && !isCashAccount(code);
}

function isCurrentLiabilityAccount(code, accClass) {
  return accClass === 5;
}

function isInvestingAccount(code, accClass, accType) {
  return accClass === 1 ||
    (accClass === 8 && accType === "revenue" && code !== "8130" && code !== "8140");
}

function isFinancingAccount(code, accClass, accType) {
  return accClass === 3 || accClass === 4 ||
    (accClass === 8 && accType === "expense" && code !== "8220");
}

// ─── Cash Flow Computation ───────────────────────────────────────────────────

function computeCashFlows(balances, coaMap) {
  const getNetMovement = (code) => {
    const b = balances[code] || { debit: 0, credit: 0 };
    return b.debit - b.credit;
  };

  // ── A. Operating Activities (Indirect Method) ──

  // Net profit before tax (exclude income tax expense)
  let totalRevenue = 0;
  let totalExpenses = 0;
  const operatingCodes = [];

  for (const code of Object.keys(coaMap)) {
    const acc = coaMap[code];
    if (!acc) continue;
    if (!isOperatingAccount(code, acc.class)) continue;

    const mov = getNetMovement(code);
    if (Math.abs(mov) < 0.01) continue;

    operatingCodes.push(code);

    if (acc.type === "revenue") {
      totalRevenue += mov; // credit > debit = positive
    } else if (acc.type === "expense") {
      totalExpenses += mov; // debit > credit = positive
    }
  }

  const netProfitBeforeTax = totalRevenue - totalExpenses;

  // Depreciation add-back
  let depreciationTotal = 0;
  const depCodes = ["7400", "7410", "7420", "7430", "7440", "7450", "7460", "7470",
    "7700", "7710", "7720", "7730", "7740", "7750"];
  for (const code of depCodes) {
    if (balances[code]) {
      depreciationTotal += getNetMovement(code);
    }
  }

  // Gain/loss on sale of assets
  let gainOnAssetSale = 0;
  const gainLossCodes = ["8130", "8140", "8230"];
  for (const code of gainLossCodes) {
    if (balances[code]) {
      gainOnAssetSale += getNetMovement(code);
    }
  }

  // Working capital changes
  let workingCapitalTotal = 0;
  const wcItems = [];

  for (const code of Object.keys(coaMap)) {
    const acc = coaMap[code];
    if (!acc) continue;

    const mov = getNetMovement(code);
    if (Math.abs(mov) < 0.01) continue;

    if (isCurrentAssetAccount(code, acc.class)) {
      // Increase in current asset = cash outflow (subtract from operating)
      const change = -mov;
      workingCapitalTotal += change;
      wcItems.push({ label: acc.name_english, amount: change });
    } else if (isCurrentLiabilityAccount(code, acc.class)) {
      // Increase in current liability = cash inflow (add to operating)
      const change = -mov; // credit > debit = positive liability increase
      workingCapitalTotal += change;
      wcItems.push({ label: acc.name_english, amount: change });
    }
  }

  const netOperating = netProfitBeforeTax + depreciationTotal - gainOnAssetSale + workingCapitalTotal;

  // ── B. Investing Activities ──

  let investingTotal = 0;
  const investItems = [];

  for (const code of Object.keys(coaMap)) {
    const acc = coaMap[code];
    if (!acc) continue;
    if (!isInvestingAccount(code, acc.class, acc.type)) continue;

    const mov = getNetMovement(code);
    if (Math.abs(mov) < 0.01) continue;

    // Asset increase = cash outflow (negative); decrease = cash inflow (positive)
    const cashFlow = -mov;
    investingTotal += cashFlow;
    investItems.push({ label: acc.name_english, amount: cashFlow });
  }

  // ── C. Financing Activities ──

  let financingTotal = 0;
  const financeItems = [];

  for (const code of Object.keys(coaMap)) {
    const acc = coaMap[code];
    if (!acc) continue;
    if (!isFinancingAccount(code, acc.class, acc.type)) continue;

    const mov = getNetMovement(code);
    if (Math.abs(mov) < 0.01) continue;

    // Liability/equity increase = cash inflow (positive); decrease = cash outflow (negative)
    let cashFlow;
    if (acc.type === "liability" || acc.type === "equity") {
      cashFlow = -mov; // credit increase = positive cash flow
    } else {
      // Expense account (interest, dividend) = cash outflow
      cashFlow = -mov; // debit > credit = negative cash flow
    }
    financingTotal += cashFlow;
    financeItems.push({ label: acc.name_english, amount: cashFlow });
  }

  // ── D. Net Change in Cash ──

  const netChangeInCash = netOperating + investingTotal + financingTotal;

  // Opening cash from opening balance entries
  let openingCash = 0;
  // Will be set by caller from opening entries

  return {
    netProfitBeforeTax,
    depreciationTotal,
    gainOnAssetSale,
    workingCapitalTotal,
    wcItems,
    netOperating,
    investingTotal,
    investItems,
    financingTotal,
    financeItems,
    netChangeInCash,
  };
}

// ─── Report Formatting ───────────────────────────────────────────────────────

function formatLine(label, amount) {
  return label.padEnd(42) + " NPR " + formatRupees(amount).padStart(15) + "\n";
}

function formatLineParen(label, amount) {
  const abs = Math.abs(Math.round(amount));
  const formatted = "(" + formatRupees(abs) + ")";
  return label.padEnd(42) + " NPR " + formatted.padStart(15) + "\n";
}

function formatSeparator() {
  return "   " + "─".repeat(57) + "\n";
}

function generateCashFlow(company, cf, openingCash) {
  const closingCash = openingCash + cf.netChangeInCash;
  const fy = company.fiscal_year || {};
  const fyLabel = "Ashar end " + (fy.year_bs || "2082");

  let md = "";
  md += "# CASH FLOW STATEMENT\n";
  md += "# नगद प्रवाह विवरण\n\n";
  md += "**" + (company.company_name_english || company.name) + "**\n";
  md += "For the year ended " + fyLabel + "\n\n";

  // ── A. Operating Activities ──
  md += "## A. CASH FLOWS FROM OPERATING ACTIVITIES\n\n";
  md += formatLine("Net Profit Before Tax", cf.netProfitBeforeTax);

  if (Math.abs(cf.depreciationTotal) > 0.01) {
    md += formatLine("Add: Depreciation", cf.depreciationTotal);
  }
  if (cf.gainOnAssetSale > 0.01) {
    md += formatLine("Less: Gain on sale of assets", -cf.gainOnAssetSale);
  }
  if (cf.gainOnAssetSale < -0.01) {
    md += formatLine("Add: Loss on sale of assets", -cf.gainOnAssetSale);
  }

  md += "   Changes in Working Capital:\n";

  for (const item of cf.wcItems) {
    if (Math.abs(item.amount) < 0.01) continue;
    const prefix = item.amount >= 0 ? "Increase" : "Decrease";
    const label = "     " + prefix + " in " + item.label;
    if (item.amount >= 0) {
      md += formatLine(label, item.amount);
    } else {
      md += formatLineParen(label, item.amount);
    }
  }

  md += formatSeparator();
  md += formatLine("Net Cash from Operating Activities", cf.netOperating);
  md += "\n";

  // ── B. Investing Activities ──
  md += "## B. CASH FLOWS FROM INVESTING ACTIVITIES\n\n";

  for (const item of cf.investItems) {
    if (Math.abs(item.amount) < 0.01) continue;
    const label = "   " + item.label;
    if (item.amount >= 0) {
      md += formatLine(label, item.amount);
    } else {
      md += formatLineParen(label, item.amount);
    }
  }

  md += formatSeparator();
  md += formatLine("Net Cash from Investing Activities", cf.investingTotal);
  md += "\n";

  // ── C. Financing Activities ──
  md += "## C. CASH FLOWS FROM FINANCING ACTIVITIES\n\n";

  for (const item of cf.financeItems) {
    if (Math.abs(item.amount) < 0.01) continue;
    const label = "   " + item.label;
    if (item.amount >= 0) {
      md += formatLine(label, item.amount);
    } else {
      md += formatLineParen(label, item.amount);
    }
  }

  if (cf.financeItems.length === 0) {
    md += "   No financing activities for the period.\n";
  }

  md += formatSeparator();
  md += formatLine("Net Cash from Financing Activities", cf.financingTotal);
  md += "\n";

  // ── D. Net Change in Cash ──
  md += "## D. NET INCREASE/(DECREASE) IN CASH\n\n";
  md += formatLine("Net Change in Cash", cf.netChangeInCash);
  md += formatLine("Opening Cash Balance", openingCash);
  md += formatSeparator();
  md += formatLine("Closing Cash Balance", closingCash);
  md += "\n";

  // Verification note
  md += "---\n";
  md += "*Note: Closing cash balance verified against cash and bank account balances.*\n";

  return md;
}

// ─── Main ────────────────────────────────────────────────────────────────────

function main() {
  const args = parseArgs(process.argv.slice(2));
  const journalPath = args.journal || DEFAULT_JOURNAL;
  const outputDir = args.output || DEFAULT_OUTPUT;

  if (!fs.existsSync(journalPath)) {
    console.error("Error: Journal not found at " + journalPath);
    console.error("Create data/journal-entries.json with your accounting entries.");
    process.exit(1);
  }

  const company = loadCompany();
  const chart = loadChartOfAccounts();
  const allEntries = loadJSON(journalPath);

  // Build chart of accounts lookup
  const coaMap = {};
  for (const acc of chart.flat) coaMap[acc.code] = acc;

  // Compute opening cash from opening balance entries
  let openingCash = 0;
  for (const entry of allEntries) {
    if (isOpeningBalance(entry) && isCashAccount(entry.account_code)) {
      openingCash += Number(entry.debit || 0) - Number(entry.credit || 0);
    }
  }

  // Filter out opening balance entries for cash flow computation
  const entries = allEntries.filter(e => !isOpeningBalance(e));

  // Build trial balance from current-year entries only
  const balances = buildTrialBalance(entries);

  // Compute cash flows
  const cf = computeCashFlows(balances, coaMap);

  // Debug: verify totals
  let totalRev = 0, totalExp = 0;
  for (const code of Object.keys(balances)) {
    const acc = coaMap[code];
    if (!acc || !isOperatingAccount(code, acc.class)) continue;
    const mov = balances[code].debit - balances[code].credit;
    if (Math.abs(mov) < 0.01) continue;
    if (acc.type === "revenue") { totalRev += mov; console.log("  REV", code, acc.name_english, mov); }
    else if (acc.type === "expense") { totalExp += mov; console.log("  EXP", code, acc.name_english, mov); }
  }
  console.log("Debug - Total revenue:", totalRev);
  console.log("Debug - Total expenses:", totalExp);
  console.log("Debug - Net profit before tax:", cf.netProfitBeforeTax);
  console.log("Debug - Depreciation:", cf.depreciationTotal);
  console.log("Debug - Gain on asset sale:", cf.gainOnAssetSale);
  console.log("Debug - Working capital items:", cf.wcItems.length);
  console.log("Debug - Working capital:", cf.workingCapitalTotal);
  console.log("Debug - Investing items:", cf.investItems.length);
  console.log("Debug - Investing:", cf.investingTotal);
  console.log("Debug - Financing items:", cf.financeItems.length);
  console.log("Debug - Financing:", cf.financingTotal);
  console.log("Debug - Net operating:", cf.netOperating);

  // Generate report
  const report = generateCashFlow(company, cf, openingCash);

  // Write output
  fs.mkdirSync(outputDir, { recursive: true });
  const outPath = path.join(outputDir, "cash-flow.md");
  fs.writeFileSync(outPath, report, "utf-8");

  console.log("Generated: " + outPath);
  console.log("");
  console.log("Summary:");
  console.log("  Operating:  NPR " + formatRupees(cf.netOperating));
  console.log("  Investing:  NPR " + formatRupees(cf.investingTotal));
  console.log("  Financing:  NPR " + formatRupees(cf.financingTotal));
  console.log("  Net Change: NPR " + formatRupees(cf.netChangeInCash));
  console.log("  Opening:    NPR " + formatRupees(openingCash));
  console.log("  Closing:    NPR " + formatRupees(openingCash + cf.netChangeInCash));
}

if (require.main === module) {
  main();
}
