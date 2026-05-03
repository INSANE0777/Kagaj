#!/usr/bin/env node

/**
 * Generates a TDS withholding report.
 *
 * Usage:
 *   node scripts/generate-tds-report.js [--journal <path>] [--output <dir>]
 *
 * Input: data/journal-entries.json (entries with tds_category metadata)
 * Output: output/tds-report.md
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
  }
  return args;
}

const TDS_CATEGORIES = {
  salary: { rate: "Progressive", legal: "Sec. 7" },
  rent: { rate: "10%", legal: "Sec. 88" },
  professional: { rate: "15%", legal: "Sec. 88" },
  construction: { rate: "3%", legal: "Sec. 88" },
  supply: { rate: "1.5%", legal: "Sec. 88" },
  interest: { rate: "15%", legal: "Sec. 88" },
  dividend: { rate: "5%", legal: "Sec. 53" },
};

function main() {
  const args = parseArgs(process.argv.slice(2));
  const journalPath = args.journal || DEFAULT_JOURNAL;
  const outputDir = args.output || DEFAULT_OUTPUT;

  if (!fs.existsSync(journalPath)) {
    console.error("Error: Journal not found at " + journalPath);
    process.exit(1);
  }

  const company = loadCompany();
  const entries = loadJSON(journalPath);

  // Group TDS entries by category
  const tdsByCategory = {};
  let totalGross = 0;
  let totalTDS = 0;

  for (const entry of entries) {
    const cat = entry.tds_category;
    if (!cat) continue;

    if (!tdsByCategory[cat]) tdsByCategory[cat] = { gross: 0, tds: 0, count: 0 };
    const gross = Number(entry.debit || 0);
    const tds = Number(entry.credit || 0);
    tdsByCategory[cat].gross += gross;
    tdsByCategory[cat].tds += tds;
    tdsByCategory[cat].count += 1;
    totalGross += gross;
    totalTDS += tds;
  }

  let md = `# TDS Withholding Report (स्रोत कर प्रतिवेदन)\n\n`;
  md += `**${company.company_name_english || company.name}**\n`;
  md += `PAN: ${company.pan_number || "N/A"}\n`;
  md += `Period: FY ${company.fiscal_year?.year_bs || "2082/83"}\n\n`;

  md += `## Summary by Category\n\n`;
  md += `| Category | Rate | Transactions | Gross Amount | TDS Deducted | Legal Basis |\n`;
  md += `|----------|------|-------------|-------------|-------------|-------------|\n`;

  for (const [cat, data] of Object.entries(tdsByCategory).sort()) {
    const info = TDS_CATEGORIES[cat] || { rate: "?", legal: "?" };
    md += `| ${cat} | ${info.rate} | ${data.count} | ${formatNPR(data.gross)} | ${formatNPR(data.tds)} | ${info.legal} |\n`;
  }

  md += `| **TOTAL** | | | **${formatNPR(totalGross)}** | **${formatNPR(totalTDS)}** | |\n\n`;

  md += `## Deposit Status\n\n`;
  md += `TDS must be deposited to the government by the 25th of the following month.\n`;
  md += `Check IRD portal (ird.gov.np) for deposit confirmation.\n`;

  fs.mkdirSync(outputDir, { recursive: true });
  const outPath = path.join(outputDir, "tds-report.md");
  fs.writeFileSync(outPath, md);
  console.log("Generated: " + outPath);
}

if (require.main === module) {
  main();
}
