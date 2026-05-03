#!/usr/bin/env node

/**
 * Monthly payroll generator for Nepal (FY 2082/83).
 *
 * Generates payslips for all employees with progressive income tax,
 * SSF/EPF contributions, CIT deductions, and employer cost breakdowns.
 *
 * Usage:
 *   node scripts/generate-payroll.js [--month 2082-05] [--output output/]
 *
 * Input:  data/employees.json
 * Output: output/payroll-[month].md
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DEFAULT_EMPLOYEES = path.join(ROOT, "data", "employees.json");
const DEFAULT_OUTPUT = path.join(ROOT, "output");

// BS month names (1=Baishakh through 12=Chaitra)
const BS_MONTHS = [
  "", "Baishakh", "Jestha", "Ashar", "Shrawan", "Bhadra", "Ashwin",
  "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra",
];

// Income tax slabs — FY 2082/83
// Individual: 0-500K@1%, 500K-700K@10%, 700K-1M@20%, 1M-2M@30%, 2M-5M@36%, 5M+@39%
const TAX_SLABS = {
  individual: [
    { min: 0, max: 500000, rate: 1 },
    { min: 500000, max: 700000, rate: 10 },
    { min: 700000, max: 1000000, rate: 20 },
    { min: 1000000, max: 2000000, rate: 30 },
    { min: 2000000, max: 5000000, rate: 36 },
    { min: 5000000, max: null, rate: 39 },
  ],
  couple: [
    { min: 0, max: 600000, rate: 1 },
    { min: 600000, max: 800000, rate: 10 },
    { min: 800000, max: 1100000, rate: 20 },
    { min: 1100000, max: 2000000, rate: 30 },
    { min: 2000000, max: 5000000, rate: 36 },
    { min: 5000000, max: null, rate: 39 },
  ],
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fail(msg) {
  console.error("Error: " + msg);
  process.exit(1);
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--month" && argv[i + 1]) { args.month = argv[++i]; }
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

function bsMonthName(bsYear, bsMonth) {
  if (bsMonth < 1 || bsMonth > 12) fail("invalid BS month: " + bsMonth + ". Must be 1-12.");
  return BS_MONTHS[bsMonth] + " " + bsYear;
}

function parseMonthArg(monthStr) {
  if (!monthStr) {
    return { year: 2083, month: 1 }; // default: Baishakh 2083
  }
  const parts = monthStr.split("-");
  if (parts.length !== 2) fail("invalid --month format. Use YYYY-MM (e.g., 2082-05)");
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  if (isNaN(year) || isNaN(month)) fail("invalid --month: " + monthStr);
  if (month < 1 || month > 12) fail("month must be 1-12");
  return { year, month };
}

/**
 * Format amount in rupees as NPR with Indian comma grouping, 2 decimal places.
 * Right-aligned to `width` characters total so decimal points line up.
 * NPR prefix appears at a fixed column position (column 6 in a 20-char field).
 */
function formatNPR(amount, width) {
  const isNeg = amount < 0;
  const abs = Math.abs(amount);
  const rupees = Math.floor(abs);
  const paisa = Math.round((abs - rupees) * 100);
  const paisaStr = String(paisa).padStart(2, "0");
  const formatted = rupees.toLocaleString("en-IN", { maximumFractionDigits: 0 });
  const numPart = (isNeg ? "-" : "") + formatted + "." + paisaStr;
  if (width === undefined) return "NPR " + numPart;
  // NPR at fixed position: 5 chars prefix + numPart right-aligned in remaining space
  const numWidth = width - 5; // space for " NPR " prefix (1 leading space + "NPR " = 5)
  return " NPR " + numPart.padStart(numWidth);
}

/** Pad NPR amount for summary table (no decimals) */
function padSummary(amount, width) {
  const rounded = Math.round(amount);
  const text = rounded.toLocaleString("en-IN", { maximumFractionDigits: 0 });
  return text.padStart(width);
}

// ─── Tax Calculation ─────────────────────────────────────────────────────────

/**
 * Calculate annual income tax using progressive slabs (FY 2082/83).
 * SSF contributors are exempt from the first 1% slab.
 * @param {number} annualIncome - Annual gross taxable income in rupees
 * @param {string} status - "married" or "unmarried"
 * @param {boolean} isSSF - Whether employee is SSF-registered
 * @returns {number} Annual tax in rupees
 */
function calculateAnnualTax(annualIncome, status, isSSF) {
  if (annualIncome <= 0) return 0;

  const taxStatus = status === "married" ? "couple" : "individual";
  const slabs = TAX_SLABS[taxStatus];

  let totalTax = 0;

  for (let i = 0; i < slabs.length; i++) {
    const slab = slabs[i];

    // SSF contributors: skip the first (1%) slab
    if (i === 0 && isSSF) continue;

    if (annualIncome <= slab.min) break;

    const upper = slab.max !== null ? slab.max : annualIncome;
    const taxableInSlab = Math.min(annualIncome, upper) - slab.min;

    if (taxableInSlab > 0) {
      totalTax += taxableInSlab * slab.rate / 100;
    }
  }

  return totalTax;
}

// ─── Payroll Calculation ─────────────────────────────────────────────────────

function calculatePayroll(emp) {
  const gross = emp.basic_salary + emp.dearness_allowance +
    emp.housing_allowance + emp.transport_allowance + emp.other_allowance;

  const annualGross = gross * 12;
  const annualTax = calculateAnnualTax(annualGross, emp.status, emp.ssf_registered);
  const monthlyTDS = annualTax / 12;

  // SSF (11% of basic) or EPF (10% of basic)
  let ssfOrEpf = 0;
  if (emp.ssf_registered) {
    ssfOrEpf = emp.basic_salary * 0.11;
  } else if (emp.epf_registered) {
    ssfOrEpf = emp.basic_salary * 0.10;
  }

  const cit = emp.cit_contribution || 0;
  const totalDeductions = ssfOrEpf + monthlyTDS + cit;
  const netSalary = gross - totalDeductions;

  // Employer costs
  let employerSSForEPF = 0;
  if (emp.ssf_registered) {
    employerSSForEPF = emp.basic_salary * 0.20;
  } else if (emp.epf_registered) {
    employerSSForEPF = emp.basic_salary * 0.10;
  }

  // Gratuity provision (non-SSF only): basic / 365 * 15 / 12
  const gratuity = emp.ssf_registered ? 0 : (emp.basic_salary / 365 * 15 / 12);

  // Festival bonus provision: basic / 12
  const festivalBonus = emp.basic_salary / 12;

  const totalEmployerCost = gross + employerSSForEPF + gratuity + festivalBonus;

  return {
    gross, annualGross, annualTax, monthlyTDS,
    ssfOrEpf, cit, totalDeductions, netSalary,
    employerSSForEPF, gratuity, festivalBonus, totalEmployerCost,
  };
}

// ─── Payslip Generation ─────────────────────────────────────────────────────

function generatePayslip(emp, calcs, monthLabel) {
  const isSSF = emp.ssf_registered;
  const contribLabel = isSSF ? "SSF (11%)" : (emp.epf_registered ? "EPF (10%)" : "Provident Fund");
  const employerLabel = isSSF ? "SSF (20%)" : (emp.epf_registered ? "EPF (10%)" : "Provident Fund");

  let md = "";
  md += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
  md += "SALARY SLIP - " + monthLabel + "\n";
  md += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
  md += "Employee: " + emp.name.padEnd(30) + "PAN: " + emp.pan + "\n";
  md += "ID: " + emp.id + "    Dept: " + emp.department + "    Designation: " + emp.designation + "\n";
  md += "\n";

  // EARNINGS
  md += "EARNINGS:\n";
  md += "  Basic Salary:              " + formatNPR(emp.basic_salary, 20) + "\n";
  md += "  Dearness Allowance:        " + formatNPR(emp.dearness_allowance, 20) + "\n";
  md += "  Housing Allowance:         " + formatNPR(emp.housing_allowance, 20) + "\n";
  md += "  Transport Allowance:       " + formatNPR(emp.transport_allowance, 20) + "\n";
  md += "  Other Allowance:           " + formatNPR(emp.other_allowance, 20) + "\n";
  md += "  ─────────────────────────────────────────\n";
  md += "  Gross Salary:              " + formatNPR(calcs.gross, 20) + "\n";
  md += "\n";

  // DEDUCTIONS
  md += "DEDUCTIONS:\n";
  md += "  Employee " + contribLabel.padEnd(19) + formatNPR(calcs.ssfOrEpf, 20) + "\n";
  md += "  TDS on Salary:             " + formatNPR(calcs.monthlyTDS, 20) + "\n";
  md += "  CIT Contribution:          " + formatNPR(calcs.cit, 20) + "\n";
  md += "  ─────────────────────────────────────────\n";
  md += "  Total Deductions:          " + formatNPR(calcs.totalDeductions, 20) + "\n";
  md += "\n";

  // NET SALARY
  md += "NET SALARY:                  " + formatNPR(calcs.netSalary, 20) + "\n";
  md += "\n";

  // EMPLOYER COSTS
  md += "EMPLOYER COSTS:\n";
  md += "  Employer " + employerLabel.padEnd(17) + formatNPR(calcs.employerSSForEPF, 20) + "\n";
  if (calcs.gratuity > 0) {
    md += "  Gratuity Provision:        " + formatNPR(calcs.gratuity, 20) + "\n";
  }
  md += "  Festival Bonus Provision:  " + formatNPR(calcs.festivalBonus, 20) + "\n";
  md += "  Total Employer Cost:       " + formatNPR(calcs.totalEmployerCost, 20) + "\n";
  md += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";

  return md;
}

// ─── Summary Table ───────────────────────────────────────────────────────────

function generateSummary(results, monthLabel) {
  let md = "";
  md += "PAYROLL SUMMARY - " + monthLabel + "\n";
  md += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
  md += "ID       Name                      Gross    SSF/EPF      TDS      CIT        Net   Employer\n";
  md += "────────────────────────────────────────────────────────────────────────────────────────────────\n";

  let tGross = 0, tSsf = 0, tTds = 0, tCit = 0, tNet = 0, tEmp = 0;

  for (const r of results) {
    const c = r.calcs;
    tGross += c.gross;
    tSsf += c.ssfOrEpf;
    tTds += c.monthlyTds || c.monthlyTDS;
    tCit += c.cit;
    tNet += c.netSalary;
    tEmp += c.totalEmployerCost;

    md += r.emp.id.padEnd(9);
    md += r.emp.name.substring(0, 25).padEnd(26);
    md += padSummary(c.gross, 9);
    md += padSummary(c.ssfOrEpf, 9);
    md += padSummary(c.monthlyTds || c.monthlyTDS, 9);
    md += padSummary(c.cit, 9);
    md += padSummary(c.netSalary, 10);
    md += padSummary(c.totalEmployerCost, 10);
    md += "\n";
  }

  md += "────────────────────────────────────────────────────────────────────────────────────────────────\n";
  md += "TOTAL".padEnd(35);
  md += padSummary(tGross, 9);
  md += padSummary(tSsf, 9);
  md += padSummary(tTds, 9);
  md += padSummary(tCit, 9);
  md += padSummary(tNet, 10);
  md += padSummary(tEmp, 10);
  md += "\n";

  return md;
}

// ─── Main ────────────────────────────────────────────────────────────────────

function main() {
  const args = parseArgs(process.argv.slice(2));
  const outputDir = args.output || DEFAULT_OUTPUT;
  const { year, month } = parseMonthArg(args.month);
  const monthLabel = bsMonthName(year, month);

  const data = loadJSON(DEFAULT_EMPLOYEES);
  if (!data.employees || data.employees.length === 0) {
    fail("no employees found in " + DEFAULT_EMPLOYEES);
  }

  fs.mkdirSync(outputDir, { recursive: true });

  const results = [];

  for (const emp of data.employees) {
    const calcs = calculatePayroll(emp);
    // Alias for summary table
    calcs.monthlyTds = calcs.monthlyTDS;
    results.push({ emp, calcs });
  }

  // Build output markdown
  let md = "";
  md += "# Monthly Payroll - " + monthLabel + "\n\n";

  for (const r of results) {
    md += generatePayslip(r.emp, r.calcs, monthLabel);
    md += "\n";
  }

  md += generateSummary(results, monthLabel);

  // Write output file
  const monthSlug = String(year) + "-" + String(month).padStart(2, "0");
  const outPath = path.join(outputDir, "payroll-" + monthSlug + ".md");
  fs.writeFileSync(outPath, md, "utf-8");

  console.log("Generated: " + outPath);
  console.log("Employees: " + results.length);
  console.log("Month: " + monthLabel);

  // Print summary to console
  console.log("");
  console.log(generateSummary(results, monthLabel));
}

if (require.main === module) {
  main();
}
