#!/usr/bin/env node

/**
 * CSV parser for Nepali bank statements.
 * Supports common formats from Nabil, NIC Asia, Global IME, Everest Bank.
 *
 * Usage:
 *   node integrations/bank-statement.js <csv-path> [--bank nabil|nic|global|everest|generic]
 *
 * Output: JSON array of { date, description, debit, credit, balance }
 */

const fs = require("fs");
const path = require("path");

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

const BANK_DETECTION = {
  "nepal bank": "nepal_bank",
  "rastriya banijya": "rastriya_banijya",
  "nabil": "nabil",
  "nepal investment mega": "nimb",
  "standard chartered": "standard_chartered",
  "himalayan bank": "himalayan",
  "nepal sbi": "nepal_sbi",
  "everest bank": "everest",
  "kumari bank": "kumari",
  "laxmi sunrise": "laxmi_sunrise",
  "nic asia": "nic",
  "mega bank": "mega",
  "agriculture development": "adbl",
  "global ime": "global_ime",
  "citizens bank": "citizens",
  "prime commercial": "prime",
  "sanima bank": "sanima",
  "machhapuchchhre": "machhapuchchhre",
  "nmb bank": "nmb",
  "prabhu bank": "prabhu",
  "gandaki bikas": "gandaki",
  "lumbini bikas": "lumbini",
  "jyoti bikas": "jyoti",
  "shangrila": "shangrila",
  "nirav": "nirav",
  "goodwill finance": "goodwill",
  "nepal finance": "nepal_finance",
};

function detectBank(text) {
  const lower = text.toLowerCase();
  for (const [keyword, bankId] of Object.entries(BANK_DETECTION)) {
    if (lower.includes(keyword)) return bankId;
  }
  return null;
}

const PARSERS = {
  nabil(rows) {
    // Nabil Bank: Date, Description, Cheque/Ref, Debit, Credit, Balance (6 cols)
    return rows.slice(1).filter(r => r.length >= 5).map(r => ({
      date: r[0],
      description: r[1],
      debit: parseFloat(r[r.length >= 6 ? 3 : 2]) || 0,
      credit: parseFloat(r[r.length >= 6 ? 4 : 3]) || 0,
      balance: parseFloat(r[r.length >= 6 ? 5 : 4]) || 0,
    }));
  },
  nic(rows) {
    // NIC Asia: Date, Description, Debit, Credit, Balance (5 cols)
    // or Date, Description, Reference, Debit, Credit, Balance (6 cols)
    const header = rows[0] || [];
    const hasRef = header.length >= 6;
    return rows.slice(1).filter(r => r.length >= 5).map(r => ({
      date: r[0],
      description: r[1],
      debit: parseFloat(hasRef ? r[3] : r[2]) || 0,
      credit: parseFloat(hasRef ? r[4] : r[3]) || 0,
      balance: parseFloat(hasRef ? r[5] : r[4]) || 0,
    }));
  },
  global_ime(rows) {
    // Global IME: Transaction Date, Value Date, Description, Debit, Credit, Balance (6 cols)
    return rows.slice(1).filter(r => r.length >= 6).map(r => ({
      date: r[0],
      description: r[2],
      debit: parseFloat(r[3]) || 0,
      credit: parseFloat(r[4]) || 0,
      balance: parseFloat(r[5]) || 0,
    }));
  },
  global(rows) { return PARSERS.global_ime(rows); }, // alias
  everest(rows) {
    // Everest Bank: Date, Particulars, Cheque No, Debit, Credit, Balance
    return rows.slice(1).filter(r => r.length >= 6).map(r => ({
      date: r[0],
      description: r[1],
      debit: parseFloat(r[3]) || 0,
      credit: parseFloat(r[4]) || 0,
      balance: parseFloat(r[5]) || 0,
    }));
  },
  // Aliases for all other banks — most use 5 or 6 column format
  nepal_bank(rows) { return PARSERS.generic(rows); },
  rastriya_banijya(rows) { return PARSERS.generic(rows); },
  nimb(rows) { return PARSERS.generic(rows); },
  standard_chartered(rows) { return PARSERS.generic(rows); },
  himalayan(rows) { return PARSERS.generic(rows); },
  nepal_sbi(rows) { return PARSERS.generic(rows); },
  mega(rows) { return PARSERS.generic(rows); },
  adbl(rows) { return PARSERS.generic(rows); },
  citizens(rows) { return PARSERS.generic(rows); },
  prime(rows) { return PARSERS.generic(rows); },
  sanima(rows) { return PARSERS.generic(rows); },
  machhapuchchhre(rows) { return PARSERS.generic(rows); },
  nmb(rows) { return PARSERS.generic(rows); },
  prabhu(rows) { return PARSERS.generic(rows); },
  // Development banks
  gandaki(rows) { return PARSERS.generic(rows); },
  lumbini(rows) { return PARSERS.generic(rows); },
  jyoti(rows) { return PARSERS.generic(rows); },
  shangrila(rows) { return PARSERS.generic(rows); },
  nirav(rows) { return PARSERS.generic(rows); },
  // Finance companies
  goodwill(rows) { return PARSERS.generic(rows); },
  nepal_finance(rows) { return PARSERS.generic(rows); },
  laxmi_sunrise(rows) { return PARSERS.generic(rows); },

  generic(rows) {
    // Generic: try to find date, description, amount columns
    const header = rows[0].map(h => h.toLowerCase());
    const dateIdx = header.findIndex(h => h.includes("date"));
    const descIdx = header.findIndex(h => h.includes("desc") || h.includes("particular") || h.includes("narration"));
    const debitIdx = header.findIndex(h => h.includes("debit") || h.includes("dr"));
    const creditIdx = header.findIndex(h => h.includes("credit") || h.includes("cr"));
    const balanceIdx = header.findIndex(h => h.includes("balance"));

    if (dateIdx < 0) {
      console.error("Error: cannot detect date column in CSV header");
      process.exit(1);
    }

    return rows.slice(1).filter(r => r.length >= header.length).map(r => ({
      date: r[dateIdx] || "",
      description: descIdx >= 0 ? r[descIdx] : "",
      debit: debitIdx >= 0 ? (parseFloat(r[debitIdx]) || 0) : 0,
      credit: creditIdx >= 0 ? (parseFloat(r[creditIdx]) || 0) : 0,
      balance: balanceIdx >= 0 ? (parseFloat(r[balanceIdx]) || 0) : 0,
    }));
  },
};

function main() {
  const args = process.argv.slice(2);
  const csvPath = args.find(a => !a.startsWith("--"));
  let bank = null;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--bank" && args[i + 1]) bank = args[i + 1];
  }

  if (!csvPath) {
    console.error("Nepal Bank Statement Parser");
    console.error("");
    console.error("Usage: node integrations/bank-statement.js <csv-path> [--bank <bank>]");
    console.error("");
    console.error("Supported banks (20 commercial + development + finance):");
    console.error("  Commercial (Class A): nabil, nic, global_ime, everest, nmb, sanima,");
    console.error("    himalayan, kumari, citizens, prime, mega, prabhu, machhapuchchhre,");
    console.error("    laxmi_sunrise, nepal_bank, rastriya_banijya, adbl, nimb, standard_chartered, nepal_sbi");
    console.error("  Development (Class B): gandaki, lumbini, jyoti, shangrila, nirav");
    console.error("  Finance (Class C): goodwill, nepal_finance");
    console.error("  Auto-detect: generic (default — detects bank from content)");
    process.exit(1);
  }

  if (!fs.existsSync(csvPath)) {
    console.error("Error: file not found: " + csvPath);
    process.exit(1);
  }

  const text = fs.readFileSync(csvPath, "utf-8");
  const rows = parseCSV(text);

  // Auto-detect bank if not specified
  if (!bank) {
    bank = detectBank(text) || "generic";
  }

  const parser = PARSERS[bank];
  if (!parser) {
    console.error("Unknown bank: " + bank + ". Run without --bank for auto-detect.");
    process.exit(1);
  }

  const transactions = parser(rows);

  // Summary
  const totalDebit = transactions.reduce((s, t) => s + t.debit, 0);
  const totalCredit = transactions.reduce((s, t) => s + t.credit, 0);

  console.log("Parsed " + transactions.length + " transactions from " + bank + " bank statement.");
  console.log("Total Debit:  NPR " + totalDebit.toLocaleString("en-IN"));
  console.log("Total Credit: NPR " + totalCredit.toLocaleString("en-IN"));
  console.log("");
  console.log(JSON.stringify(transactions, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { parseCSV, PARSERS };
