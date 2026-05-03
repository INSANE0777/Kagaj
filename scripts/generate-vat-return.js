#!/usr/bin/env node

/**
 * Generates a VAT return summary for IRD filing.
 *
 * Supports:
 *   - Domestic vs export sales (13% vs 0% zero-rated)
 *   - Monthly period filtering via --period flag
 *   - TDS credit (TDS deducted by customers on sales)
 *   - Net payable = Output VAT - Input VAT - TDS Credit
 *
 * Usage:
 *   node scripts/generate-vat-return.js [--journal <path>] [--output <dir>] [--period YYYY-MM]
 *
 * Input: data/journal-entries.json
 * Output: output/vat-return.md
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
    if (fs.existsSync(ex)) return loadJSON(ex);
    console.error("Error: company.json not found.");
    process.exit(1);
  }
  return loadJSON(p);
}

function formatNPR(amount) {
  return "NPR " + amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--journal" && argv[i + 1]) { args.journal = argv[++i]; }
    if (argv[i] === "--output" && argv[i + 1]) { args.output = argv[++i]; }
    if (argv[i] === "--period" && argv[i + 1]) { args.period = argv[++i]; }
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const journalPath = args.journal || DEFAULT_JOURNAL;
  const outputDir = args.output || DEFAULT_OUTPUT;
  const period = args.period || null; // e.g. "2025-08" for Shrawan 2082

  if (!fs.existsSync(journalPath)) {
    console.error("Error: Journal not found at " + journalPath);
    console.error("Create data/journal-entries.json with sales and purchase entries.");
    process.exit(1);
  }

  const company = loadCompany();
  let entries = loadJSON(journalPath);
  const vatRate = (company.tax?.vat_rate || 13) / 100;

  // Filter by period if --period is specified
  if (period) {
    entries = entries.filter(function (entry) {
      return entry.date && entry.date.startsWith(period);
    });
    if (entries.length === 0) {
      console.warn("Warning: No entries found for period " + period);
    }
  }

  // Domestic sales: code 6110 (taxable at 13%)
  // Export sales: code 6120 (zero-rated, 0% VAT but still reported)
  // Service revenue: code 6200 (domestic, taxable at 13%)
  var domesticSales = 0;
  var exportSales = 0;
  var serviceRevenue = 0;
  var totalPurchases = 0;

  // VAT ledger
  var outputVAT = 0;
  var inputVAT = 0;

  // TDS deducted by customers on our sales (code 2310 = Advance Tax TDS receivable)
  // 5320 = TDS Payable tracks TDS we deducted; 2310 = TDS deducted from us by customers
  var tdsCredit = 0;

  for (var i = 0; i < entries.length; i++) {
    var entry = entries[i];
    var code = String(entry.account_code);

    // Sales revenue accounts
    if (code === "6110") {
      domesticSales += Number(entry.credit || 0);
    }
    if (code === "6120") {
      exportSales += Number(entry.credit || 0);
    }
    if (code === "6200") {
      serviceRevenue += Number(entry.credit || 0);
    }

    // Purchases
    if (code === "7110" || code === "7120") {
      totalPurchases += Number(entry.debit || 0);
    }

    // Output VAT (code 5310 credit = VAT charged on sales)
    if (code === "5310") {
      outputVAT += Number(entry.credit || 0);
      inputVAT += Number(entry.debit || 0);
    }

    // Input VAT on purchases (code 2620 debit = Input VAT asset)
    if (code === "2620") {
      inputVAT += Number(entry.debit || 0);
    }

    // TDS credit: TDS deducted by customers from our payments
    // Code 2310 (Advance Tax TDS) debit entries where narration indicates customer deduction
    if (code === "2310") {
      tdsCredit += Number(entry.debit || 0);
    }
  }

  // Domestic total includes both goods sales and service revenue (both 13% VAT)
  var totalDomesticExclVAT = domesticSales + serviceRevenue;
  var domesticOutputVAT = totalDomesticExclVAT * vatRate;

  // Export sales are zero-rated
  var exportOutputVAT = 0;

  // Total output
  var totalSales = totalDomesticExclVAT + exportSales;
  var totalOutputVAT = domesticOutputVAT + exportOutputVAT;

  var netPayable = outputVAT - inputVAT - tdsCredit;

  // Period label
  var periodLabel = period || "Full Year";

  var md = "# VAT Return Summary (VAT प्रतिवेदन)\n\n";
  md += "**" + (company.company_name_english || company.name) + "**\n";
  md += "PAN: " + (company.pan_number || "N/A") + "\n";
  md += "Period: " + periodLabel;
  if (company.fiscal_year?.year_bs) {
    md += " (FY " + company.fiscal_year.year_bs + ")";
  }
  md += "\n\n";

  // Sales (Output) section - breakdown by type
  md += "## Sales (Output)\n\n";
  md += "| Description | Amount (excl. VAT) | VAT Rate | VAT Amount |\n";
  md += "|-------------|-------------------:|:--------:|-----------:|\n";
  md += "| Domestic Goods Sales (6110) | " + formatNPR(domesticSales) + " | 13% | " + formatNPR(domesticSales * vatRate) + " |\n";
  md += "| Domestic Service Revenue (6200) | " + formatNPR(serviceRevenue) + " | 13% | " + formatNPR(serviceRevenue * vatRate) + " |\n";
  md += "| Export Sales (6120) - Zero Rated | " + formatNPR(exportSales) + " | 0% | " + formatNPR(0) + " |\n";
  md += "| **Total Domestic (taxable)** | **" + formatNPR(totalDomesticExclVAT) + "** | | **" + formatNPR(domesticOutputVAT) + "** |\n";
  md += "| **Total Output** | **" + formatNPR(totalSales) + "** | | **" + formatNPR(outputVAT) + "** |\n\n";

  // Purchases (Input) section
  md += "## Purchases (Input)\n\n";
  md += "| Description | Amount (excl. VAT) | VAT Amount |\n";
  md += "|-------------|-------------------:|-----------:|\n";
  md += "| Total Purchases (7110/7120) | " + formatNPR(totalPurchases) + " | " + formatNPR(inputVAT) + " |\n";
  md += "| **Total Input** | **" + formatNPR(totalPurchases) + "** | **" + formatNPR(inputVAT) + "** |\n\n";

  // TDS Credit section
  md += "## TDS Credit (स्रोत कर)\n\n";
  md += "| Description | Amount |\n|-------------|-------:|\n";
  md += "| TDS Deducted by Customers on Sales | " + formatNPR(tdsCredit) + " |\n";
  md += "| **Total TDS Credit** | **" + formatNPR(tdsCredit) + "** |\n\n";

  // Net VAT computation
  md += "## Net VAT Computation\n\n";
  md += "| Item | Amount |\n|------|-------:|\n";
  md += "| Output VAT | " + formatNPR(outputVAT) + " |\n";
  md += "| Less: Input VAT (ITC) | " + formatNPR(inputVAT) + " |\n";
  md += "| Less: TDS Credit | " + formatNPR(tdsCredit) + " |\n";

  if (netPayable >= 0) {
    md += "| **Net VAT Payable** | **" + formatNPR(netPayable) + "** |\n";
  } else {
    md += "| **Net VAT Refundable** | **" + formatNPR(Math.abs(netPayable)) + "** |\n";
  }

  fs.mkdirSync(outputDir, { recursive: true });
  var outPath = path.join(outputDir, "vat-return.md");
  fs.writeFileSync(outPath, md);
  console.log("Generated: " + outPath);
}

if (require.main === module) {
  main();
}
