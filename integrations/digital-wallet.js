#!/usr/bin/env node

/**
 * Transaction parser for Nepali digital wallets: eSewa and Khalti (IME Khalti).
 *
 * Both eSewa and Khalti allow downloading transaction history as PDF or CSV
 * from their mobile apps or web portals. This parser extracts structured
 * transaction data from those exports.
 *
 * eSewa export format (CSV):
 *   Date, Time, Transaction ID, Particulars, Type (CR/DR), Amount, Status, Balance
 *
 * Khalti export format (CSV):
 *   Date, Time, Transaction ID, Description, Debit, Credit, Balance
 *
 * Usage:
 *   node integrations/digital-wallet.js <csv-path> [--wallet esewa|khalti|auto]
 *   node integrations/digital-wallet.js esewa-transactions.csv --wallet esewa
 *
 * For PDF exports: Use the agent's Read tool directly (Claude Code can read PDFs).
 * This script handles CSV exports only. PDF parsing is done by the agent.
 */

const fs = require("fs");
const path = require("path");

function fail(msg) {
  console.error("Error: " + msg);
  process.exit(1);
}

function parseCSV(text) {
  const lines = text.trim().split("\n");
  const rows = [];
  for (const line of lines) {
    const cells = [];
    let current = "";
    let inQuotes = false;
    for (const ch of line) {
      if (ch === '"') { inQuotes = !inQuotes; continue; }
      if (ch === "," && !inQuotes) { cells.push(current.trim()); current = ""; continue; }
      current += ch;
    }
    cells.push(current.trim());
    rows.push(cells);
  }
  return rows;
}

// ─── Wallet Detection ───────────────────────────────────────────────────────

function detectWallet(text, filename) {
  const lower = text.toLowerCase();
  const fname = (filename || "").toLowerCase();
  if (lower.includes("esewa") || lower.includes("e-sewa") || lower.includes("f1soft") || fname.includes("esewa")) return "esewa";
  if (lower.includes("khalti") || lower.includes("ime khalti") || fname.includes("khalti")) return "khalti";
  return null;
}

// ─── Transaction Categories ─────────────────────────────────────────────────

const CATEGORY_MAP = {
  // Utilities
  "electricity": { code: "7320", name: "Utilities (Electricity)", category: "utilities" },
  "nea": { code: "7320", name: "Nepal Electricity Authority", category: "utilities" },
  "khanepani": { code: "7320", name: "Water Utility", category: "utilities" },
  "ntc": { code: "7390", name: "Nepal Telecom", category: "communication" },
  "ncell": { code: "7390", name: "Ncell", category: "communication" },
  "topup": { code: "7390", name: "Mobile Top-up", category: "communication" },
  "internet": { code: "7390", name: "Internet Service", category: "communication" },

  // Transportation
  "taxi": { code: "7340", name: "Taxi/Transport", category: "travel" },
  "pathao": { code: "7340", name: "Pathao Ride", category: "travel" },
  "inDrive": { code: "7340", name: "inDrive Ride", category: "travel" },
  "bus": { code: "7340", name: "Bus Fare", category: "travel" },
  "airline": { code: "7340", name: "Airline Ticket", category: "travel" },
  "flight": { code: "7340", name: "Flight Booking", category: "travel" },

  // Shopping
  "daraz": { code: "7330", name: "Daraz Purchase", category: "office_supplies" },
  "pasal": { code: "7330", name: "Grocery/Store", category: "office_supplies" },
  "bazaar": { code: "7330", name: "Market Purchase", category: "office_supplies" },

  // Food
  "foodmandu": { code: "7340", name: "Foodmandu", category: "meals" },
  "food": { code: "7340", name: "Food Delivery", category: "meals" },
  "restaurant": { code: "7340", name: "Restaurant", category: "meals" },

  // Insurance
  "insurance": { code: "7350", name: "Insurance Premium", category: "insurance" },
  "beema": { code: "7350", name: "Insurance Premium", category: "insurance" },

  // Education
  "school": { code: "7360", name: "Education Fee", category: "education" },
  "college": { code: "7360", name: "Education Fee", category: "education" },
  "tuition": { code: "7360", name: "Tuition Fee", category: "education" },

  // Government
  "tax": { code: "5310", name: "Tax Payment", category: "tax" },
  "revenue": { code: "5310", name: "Government Revenue", category: "tax" },
  "fine": { code: "8220", name: "Fine/Penalty", category: "penalty" },

  // Transfers
  "bank transfer": { code: "2420", name: "Bank Transfer", category: "transfer" },
  "load money": { code: "2420", name: "Wallet Load", category: "transfer" },
  "send money": { code: "2420", name: "Money Transfer", category: "transfer" },
  "receive": { code: "2420", name: "Money Received", category: "transfer" },

  // Entertainment
  "movie": { code: "7340", name: "Movie/Entertainment", category: "entertainment" },
  "event": { code: "7340", name: "Event Ticket", category: "entertainment" },
};

function categorize(description) {
  const lower = description.toLowerCase();
  for (const [keyword, cat] of Object.entries(CATEGORY_MAP)) {
    if (lower.includes(keyword)) return cat;
  }
  // Default
  return { code: "7330", name: "General Expense", category: "other" };
}

// ─── eSewa Parser ───────────────────────────────────────────────────────────

function parseEsewa(rows) {
  // eSewa CSV format:
  // Date, Time, Transaction ID, Particulars, Type (CR/DR), Amount, Status, Balance
  const transactions = [];

  // Skip header row
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (r.length < 6) continue;

    const date = r[0];
    const time = r[1];
    const txnId = r[2];
    const particulars = r[3];
    const type = r[4]; // CR or DR
    const amount = parseFloat(r[5].replace(/,/g, "")) || 0;
    const status = r[6] || "Success";
    const balance = r[7] ? parseFloat(r[7].replace(/,/g, "")) : null;

    if (status.toLowerCase() !== "success") continue;

    const cat = categorize(particulars);

    transactions.push({
      date: date,
      time: time,
      transaction_id: txnId,
      description: particulars,
      type: type.toUpperCase() === "CR" ? "credit" : "debit",
      amount: amount,
      balance: balance,
      account_code: cat.code,
      category: cat.category,
      narration: cat.name + ": " + particulars,
    });
  }

  return {
    wallet: "eSewa",
    transactions: transactions,
    total_credit: transactions.filter(t => t.type === "credit").reduce((s, t) => s + t.amount, 0),
    total_debit: transactions.filter(t => t.type === "debit").reduce((s, t) => s + t.amount, 0),
  };
}

// ─── Khalti Parser ──────────────────────────────────────────────────────────

function parseKhalti(rows) {
  // Khalti CSV format:
  // Date, Time, Transaction ID, Description, Debit, Credit, Balance
  const transactions = [];

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (r.length < 5) continue;

    const date = r[0];
    const time = r[1];
    const txnId = r[2];
    const description = r[3];
    const debit = parseFloat((r[4] || "0").replace(/,/g, "")) || 0;
    const credit = parseFloat((r[5] || "0").replace(/,/g, "")) || 0;
    const balance = r[6] ? parseFloat(r[6].replace(/,/g, "")) : null;

    const cat = categorize(description);

    transactions.push({
      date: date,
      time: time,
      transaction_id: txnId,
      description: description,
      type: credit > 0 ? "credit" : "debit",
      amount: credit > 0 ? credit : debit,
      balance: balance,
      account_code: cat.code,
      category: cat.category,
      narration: cat.name + ": " + description,
    });
  }

  return {
    wallet: "Khalti (IME Khalti)",
    transactions: transactions,
    total_credit: transactions.filter(t => t.type === "credit").reduce((s, t) => s + t.amount, 0),
    total_debit: transactions.filter(t => t.type === "debit").reduce((s, t) => s + t.amount, 0),
  };
}

// ─── Output ─────────────────────────────────────────────────────────────────

function printSummary(result) {
  console.log(`Wallet: ${result.wallet}`);
  console.log(`Transactions: ${result.transactions.length}`);
  console.log(`Total Credit:  NPR ${result.total_credit.toLocaleString("en-IN")}`);
  console.log(`Total Debit:   NPR ${result.total_debit.toLocaleString("en-IN")}`);

  // Category breakdown
  const categories = {};
  for (const t of result.transactions) {
    if (t.type === "debit") {
      categories[t.category] = (categories[t.category] || 0) + t.amount;
    }
  }
  console.log("");
  console.log("Category Breakdown (Debits):");
  for (const [cat, amount] of Object.entries(categories).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${cat.padEnd(20)} NPR ${amount.toLocaleString("en-IN")}`);
  }
}

// ─── Main ───────────────────────────────────────────────────────────────────

function main() {
  const args = process.argv.slice(2);
  const csvPath = args.find(a => !a.startsWith("--"));
  let wallet = null;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--wallet" && args[i + 1]) wallet = args[i + 1];
    if (args[i] === "--json") var jsonOutput = true;
  }

  if (!csvPath) {
    console.log("Nepal Digital Wallet Transaction Parser");
    console.log("");
    console.log("Supported wallets: eSewa, Khalti (IME Khalti)");
    console.log("");
    console.log("Usage:");
    console.log("  node integrations/digital-wallet.js <csv-path> [--wallet esewa|khalti|auto]");
    console.log("");
    console.log("How to export:");
    console.log("  eSewa:  App → Transaction History → Download CSV/PDF");
    console.log("  Khalti: App → Transaction History → Export");
    console.log("");
    console.log("For PDF exports, use the agent's Read tool directly:");
    console.log("  'Read this eSewa transaction history PDF and categorize expenses'");
    return;
  }

  if (!fs.existsSync(csvPath)) fail("File not found: " + csvPath);

  const text = fs.readFileSync(csvPath, "utf-8");

  // Auto-detect wallet
  if (!wallet || wallet === "auto") {
    wallet = detectWallet(text, csvPath);
    if (!wallet) fail("Cannot detect wallet type from file. Use --wallet esewa or --wallet khalti");
  }

  const rows = parseCSV(text);
  let result;

  if (wallet === "esewa") {
    result = parseEsewa(rows);
  } else if (wallet === "khalti") {
    result = parseKhalti(rows);
  } else {
    fail("Unknown wallet: " + wallet + ". Use esewa or khalti.");
  }

  if (jsonOutput) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    printSummary(result);
    console.log("");
    console.log("Full JSON output: use --json flag");
  }
}

if (require.main === module) {
  main();
}

module.exports = { parseEsewa, parseKhalti, categorize, detectWallet };
