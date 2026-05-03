#!/usr/bin/env node

/**
 * Fixed Asset Register CLI — WDV depreciation, Nepal tax compliant.
 *
 * Usage:
 *   node scripts/asset-register.js <command> [--param value]
 *
 * Commands:
 *   add          --name <name> --category <cat> --cost <amount> --date <YYYY-MM-DD> [--salvage <amount>]
 *   depreciate   [--date <YYYY-MM-DD>]
 *   sell         --id <id> --price <amount> --date <YYYY-MM-DD>
 *   report       Full asset register report
 *   summary      Depreciation summary for tax filing
 */

const fs = require("fs");
const path = require("path");

const DATA_FILE = path.join(__dirname, "..", "data", "assets.json");
const TAX_RATES_FILE = path.join(__dirname, "..", "data", "tax-rates.json");

// ─── Depreciation rates (tax, WDV method) ───────────────────────────────────

const CATEGORY_RATES = {
  "building_permanent":   { rate: 5,      label: "Building" },
  "building_temporary":   { rate: 10,     label: "Bldg Temp" },
  "furniture_fittings":   { rate: 10,     label: "Furniture" },
  "furniture":            { rate: 10,     label: "Furniture" },
  "plant_machinery":      { rate: 10,     label: "Plant/Mach" },
  "plant":                { rate: 10,     label: "Plant/Mach" },
  "machinery":            { rate: 10,     label: "Plant/Mach" },
  "vehicles":             { rate: 15,     label: "Vehicles" },
  "vehicle":              { rate: 15,     label: "Vehicles" },
  "office_equipment":     { rate: 10,     label: "Office Equip" },
  "computer_it":          { rate: 33.33,  label: "Computer/IT" },
  "computer":             { rate: 33.33,  label: "Computer/IT" },
  "it":                   { rate: 33.33,  label: "Computer/IT" },
  "goodwill":             { rate: 20,     label: "Goodwill" },
  "other_intangibles":    { rate: 20,     label: "Intangibles" },
  "intangibles":          { rate: 20,     label: "Intangibles" },
  "building":             { rate: 5,      label: "Building" },
};

// NFRS useful life defaults (years) — for reference, not used in tax WDV
const NFRS_USEFUL_LIFE = {
  "building_permanent": 20,
  "building_temporary": 10,
  "furniture_fittings": 5,
  "furniture": 5,
  "plant_machinery": 10,
  "plant": 10,
  "machinery": 10,
  "vehicles": 8,
  "vehicle": 8,
  "office_equipment": 5,
  "computer_it": 3,
  "computer": 3,
  "it": 3,
  "goodwill": 5,
  "other_intangibles": 5,
  "intangibles": 5,
  "building": 20,
};

// ─── Helpers ────────────────────────────────────────────────────────────────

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
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) fail("invalid amount for --" + name + ": " + value);
  const [rupees, decimals = ""] = raw.split(".");
  const paisaStr = rupees + decimals.padEnd(2, "0");
  return BigInt(paisaStr);
}

function formatNPR(paisa) {
  const neg = paisa < 0n;
  const abs = neg ? -paisa : paisa;
  const rupees = abs / 100n;
  const dec = (abs % 100n).toString().padStart(2, "0");
  const text = "NPR " + rupees.toLocaleString("en-IN") + "." + dec;
  return neg ? "-" + text : text;
}

function roundDiv(numer, denom) {
  if (denom <= 0n) fail("denominator must be > 0");
  if (numer >= 0n) return (numer + denom / 2n) / denom;
  return -((-numer + denom / 2n) / denom);
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function pad(str, len) {
  const s = String(str);
  return s.length >= len ? s : s + " ".repeat(len - s.length);
}

function padLeft(str, len) {
  const s = String(str);
  return s.length >= len ? s : " ".repeat(len - s.length) + s;
}

function normalizeCategory(cat) {
  return String(cat).toLowerCase().replace(/[\s\/]+/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, "");
}

function resolveCategory(cat) {
  const norm = normalizeCategory(cat);
  if (CATEGORY_RATES[norm]) return norm;
  // Try partial matches
  for (const key of Object.keys(CATEGORY_RATES)) {
    if (norm.includes(key) || key.includes(norm)) return key;
  }
  return null;
}

// ─── Data I/O ───────────────────────────────────────────────────────────────

function loadData() {
  if (!fs.existsSync(DATA_FILE)) {
    return { assets: [], next_id: 1 };
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function saveData(data) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2) + "\n", "utf8");
}

// ─── Commands ───────────────────────────────────────────────────────────────

function cmdAdd(args) {
  const name = args.name;
  if (!name) fail("missing --name");
  const catInput = args.category;
  if (!catInput) fail("missing --category");
  const costPaisa = parseAmount(args.cost, "cost");
  const date = args.date || today();
  const salvagePaisa = args.salvage ? parseAmount(args.salvage, "salvage") : 0n;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail("invalid date format, use YYYY-MM-DD");
  if (salvagePaisa > costPaisa) fail("salvage value cannot exceed acquisition cost");

  const resolved = resolveCategory(catInput);
  if (!resolved) {
    fail("unknown category: " + catInput + ". Use: " + Object.keys(CATEGORY_RATES).join(", "));
  }

  const info = CATEGORY_RATES[resolved];
  const usefulLife = NFRS_USEFUL_LIFE[resolved] || 5;

  const data = loadData();
  const id = "FA-" + String(data.next_id).padStart(3, "0");
  data.next_id++;

  const costNum = Number(costPaisa);
  const salvageNum = Number(salvagePaisa);

  const asset = {
    id: id,
    name: name,
    category: resolved,
    acquisition_date: date,
    acquisition_cost: costNum,
    salvage_value: salvageNum,
    accumulated_depreciation: 0,
    wdv: costNum,
    tax_rate: info.rate,
    nfrs_rate: null,
    nfrs_useful_life_years: usefulLife,
    status: "active",
    location: args.location || "",
    depreciation_entries: [],
  };

  data.assets.push(asset);
  saveData(data);

  console.log("Registered asset: " + id + " — " + name);
  console.log("Category: " + info.label + " (Tax rate: " + info.rate + "%, NFRS life: " + usefulLife + " years)");
  console.log("Acquisition cost: " + formatNPR(costPaisa));
  if (salvagePaisa > 0n) console.log("Salvage value: " + formatNPR(salvagePaisa));
  console.log("Acquisition date: " + date);
}

function cmdDepreciate(args) {
  const periodDate = args.date || today();

  const data = loadData();
  const activeAssets = data.assets.filter(function (a) { return a.status === "active"; });

  if (activeAssets.length === 0) {
    console.log("No active assets to depreciate.");
    return;
  }

  // Group assets by category for pool-based WDV
  const pools = {};
  for (const asset of activeAssets) {
    const cat = asset.category;
    if (!pools[cat]) pools[cat] = [];
    pools[cat].push(asset);
  }

  let totalDep = 0n;
  const depDetails = [];

  for (const cat of Object.keys(pools)) {
    const catAssets = pools[cat];
    const info = CATEGORY_RATES[cat];
    if (!info) continue;

    const rate = info.rate;
    const rateBps = BigInt(Math.round(rate * 100));

    // Pool-based: calculate pool WDV
    let poolWdv = 0n;
    for (const asset of catAssets) {
      poolWdv += BigInt(asset.wdv);
    }

    const dep = roundDiv(poolWdv * rateBps, 10000n);

    // Distribute depreciation proportionally across assets in the category
    for (const asset of catAssets) {
      const assetWdv = BigInt(asset.wdv);
      const assetDep = poolWdv > 0n ? roundDiv(dep * assetWdv, poolWdv) : 0n;

      const newAccum = BigInt(asset.accumulated_depreciation) + assetDep;
      const newWdv = BigInt(asset.acquisition_cost) - newAccum;
      const wdvClamped = newWdv < 0n ? 0n : newWdv;

      asset.accumulated_depreciation = Number(newAccum);
      asset.wdv = Number(wdvClamped);

      asset.depreciation_entries.push({
        date: periodDate,
        depreciation: Number(assetDep),
        accumulated: Number(newAccum),
        wdv: Number(wdvClamped),
      });

      totalDep += assetDep;
      depDetails.push({
        id: asset.id,
        name: asset.name,
        category: info.label,
        rate: rate,
        dep: assetDep,
        accum: newAccum,
        wdv: wdvClamped,
      });
    }
  }

  saveData(data);

  console.log("Depreciation run for period: " + periodDate);
  console.log("=".repeat(60));
  for (const d of depDetails) {
    console.log(pad(d.id, 8) + pad(d.name, 20) + padLeft(formatNPR(d.dep).replace("NPR ", ""), 14) + " @ " + d.rate + "%");
  }
  console.log("-".repeat(60));
  console.log("Total Depreciation: " + formatNPR(totalDep));
  console.log("");

  // Journal entry
  console.log("Journal Entry:");
  console.log("  Dr. Depreciation Expense (7400)          " + formatNPR(totalDep).replace("NPR ", ""));
  console.log("  Cr. Accumulated Depreciation (1170)      " + formatNPR(totalDep).replace("NPR ", ""));
}

function cmdSell(args) {
  const id = args.id;
  if (!id) fail("missing --id");
  const pricePaisa = parseAmount(args.price, "price");
  const date = args.date;
  if (!date) fail("missing --date");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail("invalid date format, use YYYY-MM-DD");

  const data = loadData();
  const asset = data.assets.find(function (a) { return a.id === id; });
  if (!asset) fail("asset not found: " + id);
  if (asset.status !== "active") fail("asset is not active: " + id + " (status: " + asset.status + ")");

  const wdv = BigInt(asset.wdv);
  const salePrice = pricePaisa;
  const gain = salePrice - wdv;

  asset.status = "sold";
  asset.sale_date = date;
  asset.sale_price = Number(salePrice);

  saveData(data);

  const info = CATEGORY_RATES[asset.category] || { label: asset.category, rate: 0 };

  console.log("Asset Disposed: " + id + " — " + asset.name);
  console.log("=".repeat(50));
  console.log("Acquisition cost:     " + formatNPR(BigInt(asset.acquisition_cost)));
  console.log("Accum. Depreciation:  " + formatNPR(BigInt(asset.accumulated_depreciation)));
  console.log("WDV at disposal:      " + formatNPR(wdv));
  console.log("Sale price:           " + formatNPR(salePrice));
  console.log("");

  if (gain >= 0n) {
    console.log("Gain on disposal:     " + formatNPR(gain));
    console.log("");
    console.log("Journal Entry:");
    console.log("  Dr. Bank/Receivable                  " + formatNPR(salePrice).replace("NPR ", ""));
    console.log("  Dr. Accum. Depreciation (1170)       " + formatNPR(BigInt(asset.accumulated_depreciation)).replace("NPR ", ""));
    console.log("  Cr. Asset (" + info.label + ")        " + formatNPR(BigInt(asset.acquisition_cost)).replace("NPR ", ""));
    console.log("  Cr. Gain on Disposal (8130)          " + formatNPR(gain).replace("NPR ", ""));
  } else {
    const loss = -gain;
    console.log("Loss on disposal:     " + formatNPR(loss));
    console.log("");
    console.log("Journal Entry:");
    console.log("  Dr. Bank/Receivable                  " + formatNPR(salePrice).replace("NPR ", ""));
    console.log("  Dr. Accum. Depreciation (1170)       " + formatNPR(BigInt(asset.accumulated_depreciation)).replace("NPR ", ""));
    console.log("  Dr. Loss on Disposal (8230)          " + formatNPR(loss).replace("NPR ", ""));
    console.log("  Cr. Asset (" + info.label + ")        " + formatNPR(BigInt(asset.acquisition_cost)).replace("NPR ", ""));
  }
}

function cmdReport() {
  const data = loadData();

  if (data.assets.length === 0) {
    console.log("No assets registered.");
    return;
  }

  console.log("🏢 FIXED ASSET REGISTER (स्थायी सम्पत्ति रजिस्टर)");
  console.log("━".repeat(96));

  console.log(
    pad("ID", 8) +
    pad("Name", 18) +
    pad("Category", 14) +
    padLeft("Cost", 16) +
    padLeft("Accum Depr", 16) +
    padLeft("WDV", 16) +
    padLeft("Rate", 8)
  );
  console.log("─".repeat(96));

  let totalCost = 0n;
  let totalDepr = 0n;
  let totalWdv = 0n;

  for (const asset of data.assets) {
    const cost = BigInt(asset.acquisition_cost);
    const accum = BigInt(asset.accumulated_depreciation);
    const wdv = BigInt(asset.wdv);

    totalCost += cost;
    totalDepr += accum;
    totalWdv += wdv;

    const info = CATEGORY_RATES[asset.category] || { label: asset.category, rate: 0 };
    const statusTag = asset.status === "sold" ? " [SOLD]" : "";
    const shortName = asset.name.length > 16 ? asset.name.slice(0, 15) + "…" : asset.name;

    console.log(
      pad(asset.id, 8) +
      pad(shortName + statusTag, 18) +
      pad(info.label, 14) +
      padLeft(formatNPR(cost).replace("NPR ", ""), 16) +
      padLeft(formatNPR(accum).replace("NPR ", ""), 16) +
      padLeft(formatNPR(wdv).replace("NPR ", ""), 16) +
      padLeft(info.rate + "%", 8)
    );
  }

  console.log("─".repeat(96));
  console.log(
    pad("TOTAL", 8) +
    pad("", 18) +
    pad("", 14) +
    padLeft(formatNPR(totalCost).replace("NPR ", ""), 16) +
    padLeft(formatNPR(totalDepr).replace("NPR ", ""), 16) +
    padLeft(formatNPR(totalWdv).replace("NPR ", ""), 16)
  );

  // Annual depreciation estimate (current year)
  let annualDep = 0n;
  const activeAssets = data.assets.filter(function (a) { return a.status === "active"; });
  for (const asset of activeAssets) {
    const info = CATEGORY_RATES[asset.category];
    if (!info) continue;
    const rateBps = BigInt(Math.round(info.rate * 100));
    annualDep += roundDiv(BigInt(asset.wdv) * rateBps, 10000n);
  }

  // Additional depreciation: 1/3 for special industries
  const additionalDep = roundDiv(annualDep, 3n);

  console.log("");
  console.log("Annual Depreciation (current year):         " + formatNPR(annualDep));
  console.log("Additional Depreciation (special industry 1/3): " + formatNPR(additionalDep));
  console.log("");

  console.log("Journal Entry for Depreciation:");
  console.log("  Dr. Depreciation Expense (7400)           " + formatNPR(annualDep).replace("NPR ", ""));
  console.log("  Cr. Accumulated Depreciation (1170)       " + formatNPR(annualDep).replace("NPR ", ""));
}

function cmdSummary() {
  const data = loadData();

  if (data.assets.length === 0) {
    console.log("No assets registered.");
    return;
  }

  // Group by category
  const categories = {};
  for (const asset of data.assets) {
    const cat = asset.category;
    if (!categories[cat]) {
      categories[cat] = { cost: 0n, accum: 0n, wdv: 0n, count: 0, active: 0 };
    }
    categories[cat].cost += BigInt(asset.acquisition_cost);
    categories[cat].accum += BigInt(asset.accumulated_depreciation);
    categories[cat].wdv += BigInt(asset.wdv);
    categories[cat].count++;
    if (asset.status === "active") categories[cat].active++;
  }

  console.log("DEPRECIATION SUMMARY — Tax Filing");
  console.log("=".repeat(80));
  console.log(
    pad("Category", 18) +
    padLeft("Rate", 8) +
    padLeft("Gross Block", 16) +
    padLeft("Accum Depr", 16) +
    padLeft("WDV", 16) +
    padLeft("Count", 6)
  );
  console.log("-".repeat(80));

  let totalCost = 0n;
  let totalAccum = 0n;
  let totalWdv = 0n;
  let totalAnnualDep = 0n;

  for (const cat of Object.keys(categories)) {
    const info = CATEGORY_RATES[cat] || { label: cat, rate: 0 };
    const c = categories[cat];
    const rateBps = BigInt(Math.round(info.rate * 100));
    const annualDep = roundDiv(c.wdv * rateBps, 10000n);
    totalAnnualDep += annualDep;

    totalCost += c.cost;
    totalAccum += c.accum;
    totalWdv += c.wdv;

    console.log(
      pad(info.label, 18) +
      padLeft(info.rate + "%", 8) +
      padLeft(formatNPR(c.cost).replace("NPR ", ""), 16) +
      padLeft(formatNPR(c.accum).replace("NPR ", ""), 16) +
      padLeft(formatNPR(c.wdv).replace("NPR ", ""), 16) +
      padLeft(String(c.count), 6)
    );
  }

  console.log("-".repeat(80));
  console.log(
    pad("TOTAL", 18) +
    pad("", 8) +
    padLeft(formatNPR(totalCost).replace("NPR ", ""), 16) +
    padLeft(formatNPR(totalAccum).replace("NPR ", ""), 16) +
    padLeft(formatNPR(totalWdv).replace("NPR ", ""), 16)
  );

  const additionalDep = roundDiv(totalAnnualDep, 3n);

  console.log("");
  console.log("Annual Depreciation (WDV):                   " + formatNPR(totalAnnualDep));
  console.log("Additional Depreciation (special industry 1/3): " + formatNPR(additionalDep));
  console.log("Total with Additional:                        " + formatNPR(totalAnnualDep + additionalDep));
  console.log("");
  console.log("Method: Written Down Value (reducing balance) — Income Tax Act 2058, Schedule 2");
  console.log("Additional: 1/3 of normal rate for special industries, hydropower, infrastructure, export, manufacturing.");
}

// ─── CLI ────────────────────────────────────────────────────────────────────

function help() {
  console.log("Fixed Asset Register — WDV Depreciation (Nepal Tax)");
  console.log("");
  console.log("Usage: node scripts/asset-register.js <command> [--param value]");
  console.log("");
  console.log("Commands:");
  console.log("  add          --name <name> --category <cat> --cost <amount> --date <YYYY-MM-DD> [--salvage <amount>]");
  console.log("  depreciate   [--date <YYYY-MM-DD>]  Run depreciation for period (WDV method)");
  console.log("  sell         --id <id> --price <amount> --date <YYYY-MM-DD>  Dispose of asset");
  console.log("  report       Full asset register report");
  console.log("  summary      Depreciation summary for tax filing");
  console.log("");
  console.log("Categories (tax rates):");
  console.log("  building/building_permanent   5%    furniture/furniture_fittings  10%");
  console.log("  building_temporary            10%   plant_machinery/plant         10%");
  console.log("  vehicles                      15%   office_equipment              10%");
  console.log("  computer_it/computer          33.33%  goodwill                    20%");
  console.log("  other_intangibles             20%");
  console.log("");
  console.log("All amounts in NPR rupees (e.g., --cost 4850000 = NPR 48,50,000.00). Stored internally as paisa.");
  console.log("Depreciation: WDV (Written Down Value / reducing balance) method.");
  console.log("Pool-based: all assets of the same category share a depreciation pool.");
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const cmd = args._[0];

  if (!cmd || cmd === "help" || cmd === "--help" || cmd === "-h") {
    help();
    return;
  }

  switch (cmd) {
    case "add": cmdAdd(args); break;
    case "depreciate": cmdDepreciate(args); break;
    case "sell": cmdSell(args); break;
    case "report": cmdReport(); break;
    case "summary": cmdSummary(); break;
    default: fail("unknown command: " + cmd + ". Run: node scripts/asset-register.js --help");
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  cmdAdd, cmdDepreciate, cmdSell, cmdReport, cmdSummary,
  formatNPR, parseAmount, roundDiv, loadData, saveData,
};
