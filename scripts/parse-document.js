#!/usr/bin/env node

/**
 * Document parser for Nepali financial documents.
 *
 * Handles:
 * - PDF bank statements (Nabil, NIC Asia, Global IME, Everest)
 * - PDF IRD challans and TDS certificates
 * - PDF salary slips
 * - PDF brokerage statements (NEPSE)
 * - CSV bank statements (legacy)
 * - Image files (receipts, invoices) → generates Claude vision prompt
 *
 * Usage:
 *   node scripts/parse-document.js <file-path> [--type auto|bank|challan|tds|salary|broker|receipt]
 *   node scripts/parse-document.js statement.pdf
 *   node scripts/parse-document.js receipt.jpg --type receipt
 *   node scripts/parse-document.js challan.pdf --type challan
 */

const fs = require("fs");
const path = require("path");

function fail(msg) {
  console.error("Error: " + msg);
  process.exit(1);
}

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--type" && argv[i + 1]) { args.type = argv[++i]; }
    else if (argv[i] === "--output" && argv[i + 1]) { args.output = argv[++i]; }
    else if (argv[i] === "--json") { args.json = true; }
    else if (!argv[i].startsWith("--")) { args._.push(argv[i]); }
  }
  return args;
}

// ─── PDF Text Extraction ────────────────────────────────────────────────────

async function extractPdfText(filePath) {
  const pdfParse = require("pdf-parse");
  const buffer = fs.readFileSync(filePath);
  const data = await pdfParse(buffer);
  return {
    text: data.text,
    pages: data.numpages,
    info: data.info || {},
  };
}

// ─── Document Type Detection ─────────────────────────────────────────────────

function detectDocumentType(text) {
  const lower = text.toLowerCase();

  // Bank statements
  if (lower.includes("account statement") || lower.includes("account activity") ||
      lower.includes("opening balance") || lower.includes("closing balance") ||
      lower.includes("transaction date") || lower.includes("debit") && lower.includes("credit") && lower.includes("balance")) {
    return "bank";
  }

  // IRD challan
  if (lower.includes("inland revenue") || lower.includes("ird") ||
      lower.includes("challan") || lower.includes("राजस्व") ||
      lower.includes("कर भुक्तानी") || lower.includes("vat payment")) {
    return "challan";
  }

  // TDS certificate
  if (lower.includes("tds certificate") || lower.includes("withholding tax") ||
      lower.includes("source deduction") || lower.includes("स्रोत कर") ||
      lower.includes("salary certificate") || lower.includes("form 52")) {
    return "tds";
  }

  // Salary slip
  if (lower.includes("salary slip") || lower.includes("pay slip") ||
      lower.includes("payroll") || lower.includes("तलब") ||
      lower.includes("basic salary") && lower.includes("gross")) {
    return "salary";
  }

  // Brokerage / NEPSE
  if (lower.includes("nepse") || lower.includes("broker") || lower.includes("demat") ||
      lower.includes("share transaction") || lower.includes("settlement")) {
    return "broker";
  }

  return "unknown";
}

// ─── Bank Statement Parser ──────────────────────────────────────────────────

function parseBankStatement(text) {
  const lines = text.split("\n").map(l => l.trim()).filter(l => l.length > 0);
  const transactions = [];
  let bankName = "Unknown Bank";

  // Detect bank
  const lower = text.toLowerCase();
  if (lower.includes("nabil")) bankName = "Nabil Bank";
  else if (lower.includes("nic asia")) bankName = "NIC Asia Bank";
  else if (lower.includes("global ime")) bankName = "Global IME Bank";
  else if (lower.includes("everest")) bankName = "Everest Bank";
  else if (lower.includes("nepal investment")) bankName = "Nepal Investment Bank";
  else if (lower.includes("himalayan")) bankName = "Himalayan Bank";
  else if (lower.includes("kumari")) bankName = "Kumari Bank";
  else if (lower.includes("sanima")) bankName = "Sanima Bank";
  else if (lower.includes("nepal bank")) bankName = "Nepal Bank";
  else if (lower.includes("rastriya banijya")) bankName = "Rastriya Banijya Bank";

  // Pattern: date followed by amounts
  const datePattern = /(\d{4}[-\/]\d{2}[-\/]\d{2}|\d{2}[-\/.]\d{2}[-\/.]\d{4})/;
  const amountPattern = /[\d,]+\.\d{2}/;

  for (const line of lines) {
    const dateMatch = line.match(datePattern);
    if (!dateMatch) continue;

    const amounts = line.match(new RegExp(amountPattern.source, "g"));
    if (!amounts || amounts.length < 1) continue;

    const date = dateMatch[1];
    const descStart = line.indexOf(dateMatch[0]) + dateMatch[0].length;
    const descEnd = line.lastIndexOf(amounts[amounts.length - 1]);
    const description = line.substring(descStart, descEnd).trim().replace(/\s+/g, " ");

    if (description.toLowerCase().includes("opening balance") ||
        description.toLowerCase().includes("closing balance")) continue;

    // Heuristic: if line has 3+ amounts, last is balance, second-to-last is credit or debit
    let debit = 0, credit = 0, balance = 0;
    const nums = amounts.map(a => parseFloat(a.replace(/,/g, "")));

    if (nums.length >= 3) {
      balance = nums[nums.length - 1];
      // Column-based detection: if a number appears before the last, it's debit or credit
      // We use the description to guess direction
      const descLower = description.toLowerCase();
      if (descLower.includes("deposit") || descLower.includes("credit") ||
          descLower.includes("received") || descLower.includes("neft from") ||
          descLower.includes("interest credit") || descLower.includes("dividend")) {
        credit = nums[nums.length - 2];
      } else {
        debit = nums[nums.length - 2];
      }
    } else if (nums.length === 2) {
      balance = nums[1];
      debit = nums[0]; // Assume debit if only 2 numbers
    }

    transactions.push({ date, description, debit, credit, balance });
  }

  return { bankName, transactions };
}

// ─── IRD Challan Parser ─────────────────────────────────────────────────────

function parseChallan(text) {
  const result = {
    type: "ird_challan",
    pan: null,
    amount: null,
    date: null,
    challan_number: null,
    tax_type: null,
    fiscal_year: null,
    period: null,
  };

  // PAN: 9-digit number
  const panMatch = text.match(/PAN[:\s]*(\d{9})/i) || text.match(/(\d{9})/);
  if (panMatch) result.pan = panMatch[1];

  // Amount: largest number in the document
  const amounts = text.match(/[\d,]+\.\d{2}/g) || text.match(/[\d,]{4,}/g);
  if (amounts) {
    result.amount = Math.max(...amounts.map(a => parseFloat(a.replace(/,/g, ""))));
  }

  // Date
  const dateMatch = text.match(/(\d{4}[-\/]\d{2}[-\/]\d{2})/);
  if (dateMatch) result.date = dateMatch[1];

  // Challan number
  const challanMatch = text.match(/challan[:\s]*(\S+)/i);
  if (challanMatch) result.challan_number = challanMatch[1];

  // Tax type
  if (text.toLowerCase().includes("vat")) result.tax_type = "VAT";
  else if (text.toLowerCase().includes("income tax")) result.tax_type = "Income Tax";
  else if (text.toLowerCase().includes("tds") || text.toLowerCase().includes("source")) result.tax_type = "TDS";

  // Fiscal year
  const fyMatch = text.match(/(\d{4}\/\d{2,4})/);
  if (fyMatch) result.fiscal_year = fyMatch[1];

  return result;
}

// ─── TDS Certificate Parser ─────────────────────────────────────────────────

function parseTdsCertificate(text) {
  const result = {
    type: "tds_certificate",
    employer_pan: null,
    employer_name: null,
    employee_pan: null,
    employee_name: null,
    period: null,
    gross_salary: null,
    tds_deducted: null,
    tax_paid: null,
  };

  const panMatches = text.match(/(\d{9})/g);
  if (panMatches && panMatches.length >= 1) {
    result.employer_pan = panMatches[0];
    if (panMatches.length >= 2) result.employee_pan = panMatches[1];
  }

  const amounts = text.match(/[\d,]+\.\d{2}/g) || text.match(/[\d,]{4,}/g);
  if (amounts) {
    const nums = amounts.map(a => parseFloat(a.replace(/,/g, ""))).sort((a, b) => b - a);
    if (nums.length >= 1) result.gross_salary = nums[0];
    if (nums.length >= 2) result.tds_deducted = nums[1];
  }

  const fyMatch = text.match(/(\d{4}\/\d{2,4})/);
  if (fyMatch) result.period = fyMatch[1];

  return result;
}

// ─── Salary Slip Parser ─────────────────────────────────────────────────────

function parseSalarySlip(text) {
  const result = {
    type: "salary_slip",
    employee_name: null,
    employee_pan: null,
    month: null,
    basic_salary: null,
    allowances: null,
    gross_salary: null,
    pf_deduction: null,
    ssf_deduction: null,
    tds_deduction: null,
    net_salary: null,
  };

  // Extract line items
  const lines = text.split("\n");
  for (const line of lines) {
    const lower = line.toLowerCase();
    const amounts = line.match(/[\d,]+\.\d{2}/g) || line.match(/[\d,]{3,}/g);
    if (!amounts) continue;
    const amount = parseFloat(amounts[amounts.length - 1].replace(/,/g, ""));

    if (lower.includes("basic")) result.basic_salary = amount;
    else if (lower.includes("allowance")) result.allowances = (result.allowances || 0) + amount;
    else if (lower.includes("gross")) result.gross_salary = amount;
    else if (lower.includes("pf") || lower.includes("provident")) result.pf_deduction = amount;
    else if (lower.includes("ssf") || lower.includes("social security")) result.ssf_deduction = amount;
    else if (lower.includes("tds") || lower.includes("tax")) result.tds_deduction = amount;
    else if (lower.includes("net") && lower.includes("salary")) result.net_salary = amount;
  }

  const panMatch = text.match(/(\d{9})/);
  if (panMatch) result.employee_pan = panMatch[1];

  return result;
}

// ─── Claude Vision Prompt Generator ─────────────────────────────────────────

function generateVisionPrompt(filePath, docType) {
  const ext = path.extname(filePath).toLowerCase();
  const isImage = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp"].includes(ext);

  if (!isImage) return null;

  const prompts = {
    receipt: `Analyze this Nepali receipt/invoice image. Extract the following fields as JSON:
{
  "vendor_name": "vendor business name",
  "vendor_pan": "9-digit PAN if visible",
  "date": "YYYY-MM-DD",
  "items": [{"description": "", "quantity": 1, "unit_price": 0, "amount": 0}],
  "subtotal": 0,
  "vat_rate": 13,
  "vat_amount": 0,
  "total": 0,
  "payment_method": "cash/credit/bank",
  "invoice_number": ""
}
If any field is not visible, use null. Currency is NPR.`,

    challan: `Analyze this Nepali tax payment challan/receipt. Extract:
{
  "pan": "9-digit PAN",
  "tax_type": "VAT/Income Tax/TDS/Excise",
  "amount_paid": 0,
  "payment_date": "YYYY-MM-DD",
  "challan_number": "",
  "fiscal_year": "2082/83",
  "period": "month/quarter",
  "bank_name": "",
  "ird_office": ""
}`,

    tds: `Analyze this Nepali TDS certificate. Extract:
{
  "employer_name": "",
  "employer_pan": "9-digit",
  "employee_name": "",
  "employee_pan": "9-digit",
  "period": "fiscal year",
  "gross_salary": 0,
  "total_deductions": 0,
  "tds_amount": 0,
  "net_payment": 0
}`,

    auto: `Analyze this Nepali financial document. Identify the document type and extract all relevant financial data as JSON. Common document types: VAT invoice, tax challan, TDS certificate, salary slip, bank statement, insurance receipt, brokerage note. Currency is NPR (Nepali Rupees). Dates may be in Bikram Sambat (BS) or Gregorian (AD).`,
  };

  return prompts[docType] || prompts.auto;
}

// ─── Output Formatting ──────────────────────────────────────────────────────

function formatOutput(data, docType, outputFile) {
  const jsonStr = JSON.stringify(data, null, 2);

  if (outputFile) {
    fs.writeFileSync(outputFile, jsonStr, "utf-8");
    console.log("Output saved to: " + outputFile);
  }

  if (docType === "bank") {
    console.log(`\nBank: ${data.bankName}`);
    console.log(`Transactions: ${data.transactions.length}`);
    const totalDebit = data.transactions.reduce((s, t) => s + t.debit, 0);
    const totalCredit = data.transactions.reduce((s, t) => s + t.credit, 0);
    console.log(`Total Debit:  NPR ${totalDebit.toLocaleString("en-IN")}`);
    console.log(`Total Credit: NPR ${totalCredit.toLocaleString("en-IN")}`);
    console.log("");
    console.log(jsonStr);
  } else {
    console.log(jsonStr);
  }
}

// ─── Main ───────────────────────────────────────────────────────────────────

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const filePath = args._[0];

  if (!filePath) {
    console.log("Nepali Document Parser (कागजात पार्सर)");
    console.log("");
    console.log("Usage:");
    console.log("  node scripts/parse-document.js <file> [--type auto|bank|challan|tds|salary|receipt]");
    console.log("");
    console.log("Supported formats:");
    console.log("  PDF  — Digital bank statements, IRD challans, TDS certificates, salary slips");
    console.log("  CSV  — Bank statement CSV exports");
    console.log("  JPG/PNG — Receipts, invoices, challans (generates Claude vision prompt)");
    console.log("");
    console.log("Types:");
    console.log("  bank    — Bank statement (Nabil, NIC Asia, Global IME, Everest, etc.)");
    console.log("  challan — IRD tax payment challan");
    console.log("  tds     — TDS certificate from employer");
    console.log("  salary  — Salary slip / payroll");
    console.log("  broker  — NEPSE brokerage statement");
    console.log("  receipt — Purchase receipt / invoice image");
    console.log("  auto    — Auto-detect from content (default)");
    return;
  }

  if (!fs.existsSync(filePath)) {
    fail("File not found: " + filePath);
  }

  const ext = path.extname(filePath).toLowerCase();
  const isImage = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp"].includes(ext);
  const isPDF = ext === ".pdf";
  const isCSV = ext === ".csv";
  const isText = ext === ".txt";

  // Image files → generate Claude vision prompt
  if (isImage) {
    const docType = args.type || "auto";
    const prompt = generateVisionPrompt(filePath, docType);
    console.log("IMAGE FILE DETECTED");
    console.log("==================");
    console.log("");
    console.log("To extract data from this image, use Claude's vision capability:");
    console.log("");
    console.log("1. Read the image file: Read tool on " + filePath);
    console.log("2. Ask Claude: '" + prompt.substring(0, 100) + "...'");
    console.log("");
    console.log("Full prompt to use with Claude vision:");
    console.log("---");
    console.log(prompt);
    console.log("---");
    return;
  }

  // CSV files → use existing bank statement parser
  if (isCSV) {
    console.log("CSV detected. Use bank-statement.js instead:");
    console.log("  node integrations/bank-statement.js " + filePath + " --bank generic");
    return;
  }

  // Text files → read directly (for testing / simulated PDF text)
  if (isText) {
    const text = fs.readFileSync(filePath, "utf-8");
    const docType = args.type || detectDocumentType(text);
    console.log(`Text file detected. Type: ${docType}`);
    console.log("");

    let result;
    switch (docType) {
      case "bank": result = parseBankStatement(text); break;
      case "challan": result = parseChallan(text); break;
      case "tds": result = parseTdsCertificate(text); break;
      case "salary": result = parseSalarySlip(text); break;
      default: result = { type: "unknown", text_preview: text.substring(0, 2000) };
    }
    formatOutput(result, docType, args.output);
    return;
  }

  // PDF files → extract text and parse
  if (isPDF) {
    console.log("Extracting text from PDF...");
    const { text, pages } = await extractPdfText(filePath);
    console.log(`Pages: ${pages}, Characters: ${text.length}`);

    const docType = args.type || detectDocumentType(text);
    console.log(`Detected type: ${docType}`);
    console.log("");

    let result;
    switch (docType) {
      case "bank":
        result = parseBankStatement(text);
        break;
      case "challan":
        result = parseChallan(text);
        break;
      case "tds":
        result = parseTdsCertificate(text);
        break;
      case "salary":
        result = parseSalarySlip(text);
        break;
      default:
        // Generic: output raw text + detected type
        result = {
          type: "unknown",
          detected_type: docType,
          pages: pages,
          text_preview: text.substring(0, 2000),
          suggestion: "Document type not auto-detected. Try: --type bank|challan|tds|salary|receipt"
        };
    }

    formatOutput(result, docType, args.output);
    return;
  }

  fail("Unsupported file type: " + ext + ". Use PDF, CSV, or image (JPG/PNG).");
}

if (require.main === module) {
  main().catch(err => fail(err.message));
}

module.exports = {
  extractPdfText,
  detectDocumentType,
  parseBankStatement,
  parseChallan,
  parseTdsCertificate,
  parseSalarySlip,
  generateVisionPrompt,
};
