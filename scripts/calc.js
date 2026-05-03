#!/usr/bin/env node

/**
 * Deterministic tax/accounting calculator for Nepal (FY 2082/83).
 *
 * Usage:
 *   node scripts/calc.js <command> [--param value]
 *
 * Commands:
 *   income-tax    --income 1200000 [--status individual|couple]
 *   corporate-tax --profit 5000000 [--rate 25]
 *   vat           --output 130000 --input 50000
 *   tds           --amount 100000 --category rent|professional|construction|supply|interest-entity|interest-person|dividend
 *   depreciation  --value 1000000 --rate 10 [--years 5] [--wdv]
 *   capital-gains --cost 500000 --sale 700000 --type listed|unlisted|property [--days-held 400] [--status individual|couple]
 *   ssf           --basic-salary 50000
 *   epf           --basic-salary 50000
 */

function fail(msg) {
  console.error("Error: " + msg);
  process.exit(1);
}

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const eq = token.indexOf("=");
      if (eq > 2) {
        args[token.slice(2, eq)] = token.slice(eq + 1);
        continue;
      }
      const key = token.slice(2);
      const value = argv[i + 1];
      if (!value || value.startsWith("--")) {
        args[key] = true;
      } else {
        args[key] = value;
        i++;
      }
    } else {
      args._.push(token);
    }
  }
  return args;
}

function parseAmount(value, name) {
  if (value === undefined) fail("missing parameter --" + name);
  const raw = String(value).trim().replace(/\s/g, "").replace(/,/g, "");
  if (!/^-?\d+(\.\d{1,2})?$/.test(raw)) fail("invalid amount for --" + name + ": " + value);
  const neg = raw.startsWith("-");
  const abs = neg ? raw.slice(1) : raw;
  const [rupees, decimals = ""] = abs.split(".");
  const paisaStr = rupees + decimals.padEnd(2, "0");
  const paisa = BigInt(paisaStr);
  return neg ? -paisa : paisa;
}

function parseRate(value, name) {
  if (value === undefined) fail("missing parameter --" + name);
  const raw = String(value).trim().replace(",", ".");
  if (!/^-?\d+(\.\d+)?$/.test(raw)) fail("invalid rate for --" + name + ": " + value);
  return Number(raw);
}

function roundDiv(numer, denom) {
  if (denom <= 0n) fail("denominator must be > 0");
  if (numer >= 0n) return (numer + denom / 2n) / denom;
  return -((-numer + denom / 2n) / denom);
}

function parseBigInt(value, name) {
  if (value === undefined) fail("missing parameter --" + name);
  const raw = String(value).trim().replace(/\s/g, "").replace(/,/g, "");
  if (!/^\d+$/.test(raw)) fail("invalid integer for --" + name + ": " + value);
  return BigInt(raw);
}

function formatNPR(paisa) {
  const neg = paisa < 0n;
  const abs = neg ? -paisa : paisa;
  const rupees = abs / 100n;
  const dec = (abs % 100n).toString().padStart(2, "0");
  const text = "NPR " + rupees.toLocaleString("en-IN") + "." + dec;
  return neg ? "-" + text : text;
}

function printResult(title, rows) {
  console.log(title);
  console.log("=".repeat(title.length));
  for (const [k, v] of rows) {
    console.log(k + ": " + v);
  }
}

// ─── Income Tax (Individuals) — FY 2082/83 ─────────────────────────────────

const TAX_SLABS = {
  individual: [
    { min: 0n, max: 50000000n, rate: 1 },
    { min: 50000000n, max: 70000000n, rate: 10 },
    { min: 70000000n, max: 100000000n, rate: 20 },
    { min: 100000000n, max: 200000000n, rate: 30 },
    { min: 200000000n, max: 500000000n, rate: 36 },
    { min: 500000000n, max: null, rate: 39 },
  ],
  couple: [
    { min: 0n, max: 60000000n, rate: 1 },
    { min: 60000000n, max: 80000000n, rate: 10 },
    { min: 80000000n, max: 110000000n, rate: 20 },
    { min: 110000000n, max: 200000000n, rate: 30 },
    { min: 200000000n, max: 500000000n, rate: 36 },
    { min: 500000000n, max: null, rate: 39 },
  ],
};

function cmdIncomeTax(args) {
  const income = parseAmount(args.income, "income");
  const status = args.status || "individual";
  const slabs = TAX_SLABS[status];
  if (!slabs) fail("invalid status: " + status + ". Use individual|couple");

  if (income <= 0n) {
    printResult("Income Tax Calculation", [
      ["Taxable Income", formatNPR(income)],
      ["Status", status],
      ["Tax", formatNPR(0n)],
    ]);
    return;
  }

  const rows = [["Taxable Income", formatNPR(income)], ["Status", status]];
  let totalTax = 0n;

  for (const slab of slabs) {
    const upper = slab.max || income;
    const taxableInSlab = income > slab.min ? (income < upper ? income : upper) - slab.min : 0n;
    if (taxableInSlab <= 0n) continue;

    const taxForSlab = roundDiv(taxableInSlab * BigInt(slab.rate), 100n);
    totalTax += taxForSlab;
    const label = "Slab " + (slab.min / 100n).toLocaleString("en-IN") + "-" + (slab.max ? (slab.max / 100n).toLocaleString("en-IN") : "∞") + " @ " + slab.rate + "%";
    rows.push([label, formatNPR(taxForSlab)]);
  }

  rows.push(["Total Tax", formatNPR(totalTax)]);
  rows.push(["Note", "1% on first slab is Social Security Tax. SSF/pension contributors exempt."]);
  printResult("Income Tax Calculation", rows);
}

// ─── Corporate Tax ──────────────────────────────────────────────────────────

function cmdCorporateTax(args) {
  const profit = parseAmount(args.profit, "profit");
  const rate = parseRate(args.rate || "25", "rate");

  if (profit <= 0n) {
    printResult("Corporate Tax Calculation", [
      ["Taxable Profit", formatNPR(profit)],
      ["Tax", "NPR 0.00 (no profit)"],
    ]);
    return;
  }

  const rateBps = BigInt(Math.round(rate * 100));
  const tax = roundDiv(profit * rateBps, 10000n);

  printResult("Corporate Tax Calculation", [
    ["Taxable Profit", formatNPR(profit)],
    ["Rate", rate + "%"],
    ["Corporate Tax", formatNPR(tax)],
  ]);
}

// ─── VAT ────────────────────────────────────────────────────────────────────

function cmdVAT(args) {
  const output = parseAmount(args.output, "output");
  const input = parseAmount(args.input, "input");
  const netPayable = output - input;

  printResult("VAT Calculation", [
    ["Output VAT (sales)", formatNPR(output)],
    ["Input VAT (purchases)", formatNPR(input)],
    [netPayable >= 0n ? "Net Payable" : "Net Refundable", formatNPR(netPayable < 0n ? -netPayable : netPayable)],
  ]);
}

// ─── TDS ────────────────────────────────────────────────────────────────────

const TDS_RATES = {
  rent: 10,
  "consultancy-vat": 1.5,
  "consultancy-no-vat": 15,
  construction: 1.5,
  supply: 1.5,
  "interest-entity": 15,
  "interest-person": 6,
  dividend: 5,
  "insurance-commission": 15,
  commission: 15,
  windfall: 25,
  "mutual-fund-person": 5,
  "mutual-fund-entity": 15,
  "freight-non-vat": 2.5,
  "freight-vat": 1.5,
  "vehicle-hire": 1.5,
  "non-resident-contract": 5,
  "ecommerce": 1,
  "foreign-software": 5,
  "satellite-telecom": 10,
  "investment-insurance": 5,
  "retirement-approved-fund": 5,
};

function cmdTDS(args) {
  const amount = parseAmount(args.amount, "amount");
  const category = args.category || "";

  if (category === "salary") {
    fail("TDS on salary uses progressive slabs. Use: node scripts/calc.js income-tax --income <annual_salary>");
  }

  const rate = TDS_RATES[category];
  if (rate === undefined) {
    fail("unknown category: " + category + ". Use: rent, professional, construction, supply, interest-entity, interest-person, dividend, windfall, etc.");
  }

  const rateBps = BigInt(Math.round(rate * 100));
  const tds = roundDiv(amount * rateBps, 10000n);
  const netPayment = amount - tds;

  printResult("TDS Calculation", [
    ["Gross Amount", formatNPR(amount)],
    ["Category", category],
    ["TDS Rate", rate + "%"],
    ["TDS to Deduct", formatNPR(tds)],
    ["Net Payment", formatNPR(netPayment)],
  ]);
}

// ─── Depreciation (WDV Method per Schedule 2) ──────────────────────────────

function cmdDepreciation(args) {
  const value = parseAmount(args.value, "value");
  const rate = parseRate(args.rate || "10", "rate");
  const years = parseInt(args.years || "1", 10);
  const useWDV = args.wdv !== false; // WDV is default

  if (years < 1) fail("years must be >= 1");

  const rows = [
    ["Asset Value", formatNPR(value)],
    ["Rate", rate + "% per year"],
    ["Method", useWDV ? "Written Down Value (reducing balance)" : "Straight-line (NFRS only, not tax)"],
    ["", ""],
  ];

  if (useWDV) {
    let pool = value;
    for (let y = 1; y <= years; y++) {
      const rateBps = BigInt(Math.round(rate * 100));
      const dep = roundDiv(pool * rateBps, 10000n);
      pool = pool - dep;
      if (pool < 0n) pool = 0n;
      rows.push(["Year " + y + " Depreciation", formatNPR(dep)]);
      rows.push(["Year " + y + " WDV", formatNPR(pool)]);
    }
  } else {
    const annualDep = roundDiv(value * BigInt(Math.round(rate * 100)), 10000n);
    let wdv = value;
    for (let y = 1; y <= years; y++) {
      wdv = wdv - annualDep;
      if (wdv < 0n) wdv = 0n;
      rows.push(["Year " + y + " Depreciation", formatNPR(annualDep)]);
      rows.push(["Year " + y + " WDV", formatNPR(wdv)]);
    }
  }

  rows.push(["", ""]);
  rows.push(["Note", "Tax depreciation uses WDV (Schedule 2, ITA 2058). NFRS uses useful-life straight-line."]);

  printResult("Depreciation Schedule", rows);
}

// ─── Capital Gains ──────────────────────────────────────────────────────────

function cmdCapitalGains(args) {
  const cost = parseAmount(args.cost, "cost");
  const sale = parseAmount(args.sale, "sale");
  const type = args.type || "";
  const daysHeld = parseInt(args["days-held"] || "0", 10);
  const status = args.status || "individual";

  if (sale <= cost) {
    printResult("Capital Gains Tax", [
      ["Cost", formatNPR(cost)],
      ["Sale Price", formatNPR(sale)],
      ["Gain", "No gain (loss or break-even)"],
      ["Tax", "NPR 0.00"],
    ]);
    return;
  }

  const gain = sale - cost;

  // Exemption
  const exemption = status === "couple" ? 60000000n : 50000000n; // 600K / 500K in paisa
  const taxableGain = gain > exemption ? gain - exemption : 0n;

  let rate;
  const isEntity = args.entity === true;
  if (type === "listed") {
    if (isEntity) { rate = 10; }
    else { rate = daysHeld > 365 ? 5 : 7.5; }
  } else if (type === "property") {
    if (isEntity) { rate = 1.5; }
    else {
      const yearsHeld = Math.floor(daysHeld / 365);
      rate = yearsHeld >= 5 ? 5 : 7.5;
    }
  } else if (type === "unlisted") {
    // No holding period for unlisted — flat rate
    rate = isEntity ? 15 : 10;
  } else {
    fail("invalid type: " + type + ". Use: listed, unlisted, property");
  }

  const rateBps = BigInt(Math.round(rate * 100));
  const tax = roundDiv(taxableGain * rateBps, 10000n);

  const rows = [
    ["Cost", formatNPR(cost)],
    ["Sale Price", formatNPR(sale)],
    ["Capital Gain", formatNPR(gain)],
    ["Type", type],
    ["Days Held", String(daysHeld)],
  ];
  if (gain > exemption) rows.push(["Exemption", formatNPR(exemption)]);
  rows.push(["Taxable Gain", formatNPR(taxableGain)]);
  rows.push(["Rate", rate + "%"]);
  rows.push(["Capital Gains Tax", formatNPR(tax)]);

  printResult("Capital Gains Tax", rows);
}

// ─── SSF ────────────────────────────────────────────────────────────────────

function cmdSSF(args) {
  const basicSalary = parseAmount(args["basic-salary"], "basic-salary");
  const employeeRate = 11;
  const employerRate = 20;

  const employeeContrib = roundDiv(basicSalary * BigInt(employeeRate * 100), 10000n);
  const employerContrib = roundDiv(basicSalary * BigInt(employerRate * 100), 10000n);
  const totalContrib = employeeContrib + employerContrib;

  printResult("SSF Contribution (Social Security Fund)", [
    ["Basic Salary", formatNPR(basicSalary)],
    ["Employee (11%)", formatNPR(employeeContrib)],
    ["Employer (20%)", formatNPR(employerContrib)],
    ["Total (31%)", formatNPR(totalContrib)],
    ["", ""],
    ["Note", "Mandatory for private sector. SSF contributors exempt from 1% Social Security Tax."],
    ["Source", "ssf.gov.np, Contribution-Based Social Security Act, 2074"],
  ]);
}

// ─── EPF ────────────────────────────────────────────────────────────────────

function cmdEPF(args) {
  const basicSalary = parseAmount(args["basic-salary"], "basic-salary");
  const rate = 10;

  const employeeContrib = roundDiv(basicSalary * BigInt(rate * 100), 10000n);
  const employerContrib = roundDiv(basicSalary * BigInt(rate * 100), 10000n);
  const totalContrib = employeeContrib + employerContrib;

  printResult("EPF Contribution (Employee Provident Fund)", [
    ["Basic Salary", formatNPR(basicSalary)],
    ["Employee (10%)", formatNPR(employeeContrib)],
    ["Employer (10%)", formatNPR(employerContrib)],
    ["Total (20%)", formatNPR(totalContrib)],
    ["Interest Rate", "4.25% per annum"],
    ["Source", "epf.org.np"],
  ]);
}

// ─── Penalty ───────────────────────────────────────────────────────────────

const PENALTY_TYPES = [
  "late-filing", "late-payment", "false-statement-knowing", "false-statement-unknowing",
  "failure-tds-deduct", "failure-tds-deposit", "late-vat-filing", "manipulable-software",
  "business-in-personal",
];

function cmdPenalty(args) {
  const type = args.type || "";
  if (!PENALTY_TYPES.includes(type)) {
    fail("invalid penalty type: " + type + ". Use: " + PENALTY_TYPES.join(", "));
  }

  const rows = [["Penalty Type", type]];
  let penalty = 0n;
  let formula = "";

  // late-filing: Rs 1,200/year OR 0.1% of assessable income, whichever is higher
  if (type === "late-filing") {
    const income = parseAmount(args.income, "income");
    const flat = 120000n; // Rs 1,200 = 120,000 paisa
    const percent = roundDiv(income, 1000n); // 0.1% = 1/1000
    penalty = flat > percent ? flat : percent;
    formula = "max(Rs 1,200, 0.1% of Rs " + (income / 100n) + ")";
    rows.push(["Assessable Income", formatNPR(income)]);
    rows.push(["Rs 1,200 flat", formatNPR(flat)]);
    rows.push(["0.1% of income", formatNPR(percent)]);
  }

  // late-payment: 15% per annum interest, prorated by days
  if (type === "late-payment") {
    const amount = parseAmount(args.amount, "amount");
    const days = parseBigInt(args.days, "days");
    // interest = amount * 15% * days / 365
    penalty = roundDiv(amount * 15n * days, 36500n);
    formula = "15% p.a. x " + days + " days / 365";
    rows.push(["Tax Amount", formatNPR(amount)]);
    rows.push(["Days Late", String(days)]);
  }

  // false-statement-knowing: 100% of tax short-paid
  if (type === "false-statement-knowing") {
    const amount = parseAmount(args.amount, "amount");
    penalty = amount;
    formula = "100% of tax short-paid";
    rows.push(["Tax Short-Paid", formatNPR(amount)]);
  }

  // false-statement-unknowing: 50% of tax short-paid
  if (type === "false-statement-unknowing") {
    const amount = parseAmount(args.amount, "amount");
    penalty = roundDiv(amount, 2n);
    formula = "50% of tax short-paid";
    rows.push(["Tax Short-Paid", formatNPR(amount)]);
  }

  // failure-tds-deduct: equal to TDS not deducted
  if (type === "failure-tds-deduct") {
    const amount = parseAmount(args.amount, "amount");
    penalty = amount;
    formula = "Equal to TDS not deducted";
    rows.push(["TDS Not Deducted", formatNPR(amount)]);
  }

  // failure-tds-deposit: 15% per annum interest on TDS amount
  if (type === "failure-tds-deposit") {
    const amount = parseAmount(args.amount, "amount");
    const days = parseBigInt(args.days, "days");
    penalty = roundDiv(amount * 15n * days, 36500n);
    formula = "15% p.a. x " + days + " days / 365";
    rows.push(["TDS Amount", formatNPR(amount)]);
    rows.push(["Days Late", String(days)]);
  }

  // late-vat-filing: 0.1% per day of tax due (max 30 days)
  if (type === "late-vat-filing") {
    const amount = parseAmount(args.amount, "amount");
    const rawDays = parseBigInt(args.days, "days");
    const cappedDays = rawDays > 30n ? 30n : rawDays;
    penalty = roundDiv(amount * cappedDays, 1000n); // 0.1% * days = days/1000
    formula = "0.1% x " + cappedDays + " days" + (rawDays > 30n ? " (capped from " + rawDays + ")" : "");
    rows.push(["Tax Due", formatNPR(amount)]);
    rows.push(["Days Late", String(rawDays)]);
    if (rawDays > 30n) rows.push(["Days Capped", "30"]);
  }

  // manipulable-software: Rs 500,000 flat
  if (type === "manipulable-software") {
    penalty = 50000000n; // Rs 500,000 in paisa
    formula = "Rs 500,000 flat";
  }

  // business-in-personal: Rs 5,000 or 2.5% of amount, whichever is higher
  if (type === "business-in-personal") {
    const amount = parseAmount(args.amount, "amount");
    const flat = 500000n; // Rs 5,000 in paisa
    const percent = roundDiv(amount * 25n, 1000n); // 2.5% = 25/1000
    penalty = flat > percent ? flat : percent;
    formula = "max(Rs 5,000, 2.5%)";
    rows.push(["Amount Involved", formatNPR(amount)]);
    rows.push(["Rs 5,000 flat", formatNPR(flat)]);
    rows.push(["2.5% of amount", formatNPR(percent)]);
  }

  rows.push(["Formula", formula]);
  rows.push(["Penalty", formatNPR(penalty)]);
  rows.push(["Note", "Per Income Tax Act 2058 / VAT Act 2052. Consult IRD for actual assessment."]);

  printResult("Penalty Calculation", rows);
}

// ─── Employer Cost ─────────────────────────────────────────────────────────

function cmdEmployerCost(args) {
  const basic = parseAmount(args.basic, "basic");
  const isSSF = args.ssf === true;

  const rows = [["Basic Salary", formatNPR(basic)]];
  let total = basic;

  // SSF employer portion (20%) or EPF employer portion (10%)
  if (isSSF) {
    const ssf = roundDiv(basic * 20n, 100n);
    rows.push(["SSF Employer (20%)", formatNPR(ssf)]);
    total += ssf;
  } else {
    const epf = roundDiv(basic * 10n, 100n);
    rows.push(["EPF Employer (10%)", formatNPR(epf)]);
    total += epf;
  }

  // Gratuity provision: 15 days basic / 365 days per month — only for non-SSF
  if (!isSSF) {
    const dailyRate = roundDiv(basic, 30n); // basic / 30 = per day
    const gratuityPerMonth = roundDiv(dailyRate * 15n, 365n); // 15 days / 365 per month
    rows.push(["Gratuity Provision/month", formatNPR(gratuityPerMonth)]);
    total += gratuityPerMonth;
  }

  // Leave encashment provision: basic / 30 per day
  const dailyRate2 = roundDiv(basic, 30n);
  rows.push(["Leave Encashment Provision/day", formatNPR(dailyRate2)]);

  // Festival bonus provision: 1 month basic / 12 per month
  const festivalPerMonth = roundDiv(basic, 12n);
  rows.push(["Festival Bonus Provision/month", formatNPR(festivalPerMonth)]);
  total += festivalPerMonth;

  rows.push(["", ""]);
  rows.push(["Scheme", isSSF ? "SSF (Social Security Fund)" : "EPF (Employee Provident Fund)"]);
  rows.push(["Monthly Total Cost", formatNPR(total)]);
  rows.push(["Annual Total Cost (approx)", formatNPR(total * 12n)]);
  rows.push(["Note", "Leave encashment shown per-day. Actual depends on accumulated days. Gratuity only for non-SSF."]);

  printResult("Employer Cost Breakdown", rows);
}

// ─── Stamp Duty ────────────────────────────────────────────────────────────

const STAMP_RATES = {
  metro: 500,        // 5.0%
  submetro: 450,     // 4.5%
  municipality: 400,  // 4.0%
  rural: 200,         // 2.0%
};

function cmdStampDuty(args) {
  const amount = parseAmount(args.amount, "amount");
  const location = args.location || "";
  const rateBps = STAMP_RATES[location];
  if (rateBps === undefined) {
    fail("invalid location: " + location + ". Use: metro|submetro|municipality|rural");
  }
  const isApartment = args.apartment === true;
  const isWomen = args.women === true;
  const storey = parseInt(args.storey || "0", 10);

  let ratePercent = rateBps / 100;

  // Apartment: 1%, Apartment 5+ storey: 0.5%
  if (isApartment) {
    ratePercent = storey >= 5 ? 0.5 : 1;
  }

  const rows = [["Transaction Amount", formatNPR(amount)]];
  if (isApartment) {
    rows.push(["Location", location + " (apartment override)"]);
    rows.push(["Storey", storey >= 5 ? "5+" : String(storey)]);
  } else {
    rows.push(["Location", location]);
  }
  rows.push(["Base Rate", ratePercent + "%"]);

  // Women concession: 25% off (30% for rural)
  if (isWomen) {
    const concession = location === "rural" ? 30 : 25;
    const discountBps = BigInt(Math.round(ratePercent * 100 * concession));
    ratePercent = ratePercent * (100 - concession) / 100;
    rows.push(["Women Concession", concession + "% discount"]);
  }

  // Calculate duty: amount * ratePercent / 100
  const rateForCalc = BigInt(Math.round(ratePercent * 100));
  const duty = roundDiv(amount * rateForCalc, 10000n);

  rows.push(["Effective Rate", ratePercent + "%"]);
  rows.push(["Stamp Duty", formatNPR(duty)]);
  rows.push(["Note", "Per Nepal Stamp Act. Actual rates may vary by agreement type."]);

  printResult("Stamp Duty Calculation", rows);
}

// ─── Leave Encashment ──────────────────────────────────────────────────────

function cmdLeaveEncashment(args) {
  const basic = parseAmount(args.basic, "basic");
  const accumulated = parseBigInt(args["accumulated-days"], "accumulated-days");
  const cap = parseBigInt(args.cap || "90", "cap");

  if (accumulated <= cap) {
    printResult("Leave Encashment Calculation", [
      ["Basic Salary", formatNPR(basic)],
      ["Accumulated Days", String(accumulated)],
      ["Cap", String(cap)],
      ["Excess Days", "0"],
      ["Encashment", formatNPR(0n)],
      ["Note", "No encashment — accumulated days do not exceed cap."],
    ]);
    return;
  }

  const excess = accumulated - cap;
  const dailyRate = roundDiv(basic, 30n);
  const encashment = dailyRate * excess;

  printResult("Leave Encashment Calculation", [
    ["Basic Salary", formatNPR(basic)],
    ["Accumulated Days", String(accumulated)],
    ["Cap", String(cap)],
    ["Excess Days", String(excess)],
    ["Daily Rate (basic/30)", formatNPR(dailyRate)],
    ["Encashment", formatNPR(encashment)],
    ["Note", "Formula: (basic / 30) x (accumulated - cap). Cap default is 90 days."],
  ]);
}

// ─── CLI ────────────────────────────────────────────────────────────────────

function help() {
  console.log("Nepal Tax Calculator (कर गणक) — FY 2082/83");
  console.log("");
  console.log("Usage: node scripts/calc.js <command> [--param value]");
  console.log("");
  console.log("Commands:");
  console.log("  income-tax     --income <amount> [--status individual|couple]");
  console.log("  corporate-tax  --profit <amount> [--rate 25]");
  console.log("  vat            --output <amount> --input <amount>");
  console.log("  tds            --amount <amount> --category <category>");
  console.log("  depreciation   --value <amount> --rate <percent> [--years N] [--wdv]");
  console.log("  capital-gains  --cost <amount> --sale <amount> --type listed|unlisted|property [--days-held N] [--status individual|couple] [--entity]");
  console.log("  ssf            --basic-salary <amount>");
  console.log("  epf            --basic-salary <amount>");
  console.log("  penalty        --type <type> [--amount <amount>] [--income <amount>] [--days N]");
  console.log("  employer-cost  --basic <amount> [--ssf]");
  console.log("  stamp-duty     --amount <amount> --location metro|submetro|municipality|rural [--apartment] [--storey N] [--women]");
  console.log("  leave-encashment --basic <amount> --accumulated-days N [--cap 90]");
  console.log("");
  console.log("TDS categories: rent, consultancy-vat (1.5%), consultancy-no-vat (15%), construction, supply,");
  console.log("                interest-entity, interest-person, dividend, windfall, commission, insurance-commission,");
  console.log("                mutual-fund-person, mutual-fund-entity, freight-non-vat, freight-vat, vehicle-hire,");
  console.log("                non-resident-contract, ecommerce, foreign-software, satellite-telecom, investment-insurance");
  console.log("");
  console.log("Penalty types: late-filing, late-payment, false-statement-knowing, false-statement-unknowing,");
  console.log("               failure-tds-deduct, failure-tds-deposit, late-vat-filing, manipulable-software,");
  console.log("               business-in-personal");
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const cmd = args._[0];

  if (!cmd || cmd === "help" || cmd === "--help" || cmd === "-h") {
    help();
    return;
  }

  switch (cmd) {
    case "income-tax": cmdIncomeTax(args); break;
    case "corporate-tax": cmdCorporateTax(args); break;
    case "vat": cmdVAT(args); break;
    case "tds": cmdTDS(args); break;
    case "depreciation": cmdDepreciation(args); break;
    case "capital-gains": cmdCapitalGains(args); break;
    case "ssf": cmdSSF(args); break;
    case "epf": cmdEPF(args); break;
    case "penalty": cmdPenalty(args); break;
    case "employer-cost": cmdEmployerCost(args); break;
    case "stamp-duty": cmdStampDuty(args); break;
    case "leave-encashment": cmdLeaveEncashment(args); break;
    default: fail("unknown command: " + cmd + ". Run: node scripts/calc.js --help");
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  cmdIncomeTax, cmdCorporateTax, cmdVAT, cmdTDS,
  cmdDepreciation, cmdCapitalGains, cmdSSF, cmdEPF,
  cmdPenalty, cmdEmployerCost, cmdStampDuty, cmdLeaveEncashment,
  formatNPR, parseAmount, parseBigInt, roundDiv,
};
