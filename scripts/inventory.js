#!/usr/bin/env node

/**
 * Inventory Management CLI — FIFO method, NFRS compliant.
 *
 * Usage:
 *   node scripts/inventory.js <command> [--param value]
 *
 * Commands:
 *   add     --sku <code> --name <name> --quantity N --cost <amount> [--date YYYY-MM-DD] [--category <cat>]
 *   sell    --sku <code> --quantity N --price <amount> [--date YYYY-MM-DD]
 *   adjust  --sku <code> --quantity N --reason "damaged|expired|count"
 *   report  — Full inventory report with valuation
 *   nrv     --sku <code> --market-price <amount>
 */

const fs = require("fs");
const path = require("path");

const DATA_FILE = path.join(__dirname, "..", "data", "inventory.json");
const VAT_RATE = 13; // Nepal standard VAT rate %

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

function parsePositiveInt(value, name) {
  if (value === undefined) fail("missing parameter --" + name);
  const n = parseInt(String(value), 10);
  if (isNaN(n) || n <= 0) fail("invalid positive integer for --" + name + ": " + value);
  return n;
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

// ─── Data I/O ───────────────────────────────────────────────────────────────

function loadData() {
  if (!fs.existsSync(DATA_FILE)) {
    return { items: [], movements: [] };
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function saveData(data) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2) + "\n", "utf8");
}

// ─── FIFO Core ──────────────────────────────────────────────────────────────

function findItem(data, sku) {
  return data.items.find(function (it) { return it.sku === sku; }) || null;
}

function recalcItem(item) {
  let totalQty = 0;
  let totalVal = 0n;
  for (const lot of item.lots) {
    const remaining = lot.remaining;
    totalQty += remaining;
    totalVal += BigInt(remaining) * BigInt(lot.cost_per_unit);
  }
  item.total_quantity = totalQty;
  item.total_value = Number(totalVal);
  item.average_cost = totalQty > 0 ? Number(totalVal / BigInt(totalQty)) : 0;
}

// ─── Commands ───────────────────────────────────────────────────────────────

function cmdAdd(args) {
  const sku = args.sku;
  if (!sku) fail("missing --sku");
  const name = args.name;
  if (!name) fail("missing --name");
  const quantity = parsePositiveInt(args.quantity, "quantity");
  const costPaisa = parseAmount(args.cost, "cost");
  const date = args.date || today();
  const category = args.category || "General";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail("invalid date format, use YYYY-MM-DD");

  const costPerUnit = Number(costPaisa);
  const total = costPerUnit * quantity;

  const data = loadData();
  let item = findItem(data, sku);

  if (!item) {
    item = {
      sku: sku,
      name: name,
      category: category,
      unit: "piece",
      lots: [],
      total_quantity: 0,
      total_value: 0,
      average_cost: 0,
    };
    data.items.push(item);
  }

  item.lots.push({
    date: date,
    quantity: quantity,
    cost_per_unit: costPerUnit,
    remaining: quantity,
  });

  recalcItem(item);

  data.movements.push({
    date: date,
    sku: sku,
    type: "purchase",
    quantity: quantity,
    cost_per_unit: costPerUnit,
    total: total,
  });

  saveData(data);

  console.log("Added " + quantity + " x " + sku + " (" + name + ") @ " + formatNPR(costPaisa) + " each");
  console.log("Total stock: " + item.total_quantity + " units, Avg cost: " + formatNPR(BigInt(item.average_cost)));
}

function cmdSell(args) {
  const sku = args.sku;
  if (!sku) fail("missing --sku");
  const quantity = parsePositiveInt(args.quantity, "quantity");
  const pricePaisa = parseAmount(args.price, "price");
  const date = args.date || today();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail("invalid date format, use YYYY-MM-DD");

  const data = loadData();
  const item = findItem(data, sku);
  if (!item) fail("item not found: " + sku);
  if (item.total_quantity < quantity) fail("insufficient stock: have " + item.total_quantity + ", need " + quantity);

  const pricePerUnit = Number(pricePaisa);

  // FIFO: consume oldest lots first
  let remaining = quantity;
  let cogs = 0n;
  const lotsConsumed = [];

  for (const lot of item.lots) {
    if (remaining <= 0) break;
    if (lot.remaining <= 0) continue;

    const take = Math.min(remaining, lot.remaining);
    lot.remaining -= take;
    remaining -= take;

    const lotCost = BigInt(take) * BigInt(lot.cost_per_unit);
    cogs += lotCost;

    lotsConsumed.push({
      date: lot.date,
      quantity: take,
      cost_per_unit: lot.cost_per_unit,
      cost: lotCost,
    });
  }

  recalcItem(item);

  // Remove fully consumed lots
  item.lots = item.lots.filter(function (l) { return l.remaining > 0; });

  const revenue = BigInt(quantity) * pricePaisa;
  const profit = revenue - cogs;

  // VAT calculation: price is inclusive of VAT
  // Sale amount (ex-VAT) = revenue / 1.13, VAT = revenue - ex-VAT
  const vatMultiplier = 113n;
  const revenueExVat = roundDiv(revenue * 100n, vatMultiplier);
  const outputVat = revenue - revenueExVat;

  data.movements.push({
    date: date,
    sku: sku,
    type: "sale",
    quantity: quantity,
    cost_per_unit: Number(revenue / BigInt(quantity)),
    sale_price: pricePerUnit,
    total: Number(revenue),
    cogs: Number(cogs),
    profit: Number(profit),
  });

  saveData(data);

  console.log("Sold " + quantity + " x " + sku + " @ " + formatNPR(pricePaisa) + " each");
  console.log("COGS (FIFO): " + formatNPR(cogs));
  console.log("Profit: " + formatNPR(profit));
  console.log("");
  console.log("FIFO lot breakdown:");
  for (const lc of lotsConsumed) {
    console.log("  " + lc.quantity + " from lot " + lc.date + " @ " + formatNPR(BigInt(lc.cost_per_unit)) + " = " + formatNPR(lc.cost));
  }

  // Journal entry
  console.log("");
  console.log("Journal Entry:");
  console.log("  Sale of " + quantity + " " + sku + " @ " + formatNPR(pricePaisa) + " each:");
  console.log("    Dr. Accounts Receivable (2210)    " + padLeft(formatNPR(revenue).replace("NPR ", ""), 12));
  console.log("    Cr. Sales Revenue (6110)          " + padLeft(formatNPR(revenueExVat).replace("NPR ", ""), 12));
  console.log("    Cr. Output VAT (5310)             " + padLeft(formatNPR(outputVat).replace("NPR ", ""), 12));
  console.log("");
  console.log("  COGS (FIFO):");
  console.log("    Dr. COGS (7110)                   " + padLeft(formatNPR(cogs).replace("NPR ", ""), 12));
  console.log("    Cr. Inventory (2130)              " + padLeft(formatNPR(cogs).replace("NPR ", ""), 12));
}

function cmdAdjust(args) {
  const sku = args.sku;
  if (!sku) fail("missing --sku");
  const quantity = parsePositiveInt(args.quantity, "quantity");
  const reason = args.reason;
  if (!reason) fail("missing --reason");
  if (!["damaged", "expired", "count"].includes(reason)) fail("invalid reason: use damaged|expired|count");

  const data = loadData();
  const item = findItem(data, sku);
  if (!item) fail("item not found: " + sku);
  if (item.total_quantity < quantity) fail("insufficient stock to adjust: have " + item.total_quantity + ", need " + quantity);

  // Consume via FIFO to determine cost of adjusted units
  let remaining = quantity;
  let adjCost = 0n;

  for (const lot of item.lots) {
    if (remaining <= 0) break;
    if (lot.remaining <= 0) continue;

    const take = Math.min(remaining, lot.remaining);
    lot.remaining -= take;
    remaining -= take;
    adjCost += BigInt(take) * BigInt(lot.cost_per_unit);
  }

  recalcItem(item);
  item.lots = item.lots.filter(function (l) { return l.remaining > 0; });

  const date = today();
  data.movements.push({
    date: date,
    sku: sku,
    type: "adjustment",
    reason: reason,
    quantity: -quantity,
    cost: Number(adjCost),
  });

  saveData(data);

  console.log("Adjusted " + sku + ": -" + quantity + " units (" + reason + ")");
  console.log("Adjustment cost (FIFO): " + formatNPR(adjCost));
  console.log("Remaining stock: " + item.total_quantity + " units");
}

function cmdReport() {
  const data = loadData();

  if (data.items.length === 0) {
    console.log("No inventory items found.");
    return;
  }

  console.log("📦 INVENTORY REPORT (भण्डार प्रतिवेदन)");
  console.log("━".repeat(78));

  // Header
  console.log(
    pad("SKU", 14) +
    pad("Name", 22) +
    padLeft("Qty", 6) +
    padLeft("Avg Cost", 14) +
    padLeft("Total Value", 16) +
    padLeft("NRV Status", 12)
  );
  console.log("─".repeat(78));

  let grandTotal = 0n;
  let totalQty = 0;

  for (const item of data.items) {
    const avgCost = BigInt(item.average_cost);
    const totalVal = BigInt(item.total_value);
    grandTotal += totalVal;
    totalQty += item.total_quantity;

    const shortName = item.name.length > 20 ? item.name.slice(0, 19) + "…" : item.name;

    console.log(
      pad(item.sku, 14) +
      pad(shortName, 22) +
      padLeft(String(item.total_quantity), 6) +
      padLeft(formatNPR(avgCost).replace("NPR ", ""), 14) +
      padLeft(formatNPR(totalVal).replace("NPR ", ""), 16) +
      padLeft("At Cost", 12)
    );
  }

  console.log("─".repeat(78));
  console.log(
    pad("TOTAL", 14) +
    pad("", 22) +
    padLeft(String(totalQty), 6) +
    pad("", 14) +
    padLeft(formatNPR(grandTotal).replace("NPR ", ""), 16)
  );

  // Period totals from movements
  let periodCogs = 0n;
  let periodRevenue = 0n;
  for (const m of data.movements) {
    if (m.type === "sale") {
      periodCogs += BigInt(m.cogs || 0);
      periodRevenue += BigInt(m.total || 0);
    }
  }
  const grossProfit = periodRevenue - periodCogs;

  console.log("");
  console.log("FIFO COGS This Period: " + formatNPR(periodCogs));
  console.log("Gross Profit on Sales: " + formatNPR(grossProfit));
}

function cmdNRV(args) {
  const sku = args.sku;
  if (!sku) fail("missing --sku");
  const marketPricePaisa = parseAmount(args["market-price"], "market-price");

  const data = loadData();
  const item = findItem(data, sku);
  if (!item) fail("item not found: " + sku);

  const avgCost = BigInt(item.average_cost);
  const totalValue = BigInt(item.total_value);
  const nrvPerUnit = marketPricePaisa;
  const nrvTotal = BigInt(item.total_quantity) * nrvPerUnit;

  const lowerOfCost = avgCost <= nrvPerUnit ? avgCost : nrvPerUnit;
  const lowerOfTotal = totalValue <= nrvTotal ? totalValue : nrvTotal;

  const needsWriteDown = nrvPerUnit < avgCost;
  const writeDown = needsWriteDown ? (avgCost - nrvPerUnit) * BigInt(item.total_quantity) : 0n;

  console.log("NRV Check: " + sku + " (" + item.name + ")");
  console.log("=".repeat(50));
  console.log("Quantity:          " + item.total_quantity);
  console.log("Average Cost:      " + formatNPR(avgCost));
  console.log("Market Price (NRV):" + formatNPR(nrvPerUnit));
  console.log("Total at Cost:     " + formatNPR(totalValue));
  console.log("Total at NRV:      " + formatNPR(nrvTotal));
  console.log("Valuation:         " + formatNPR(lowerOfCost) + " per unit (" + (needsWriteDown ? "NRV" : "Cost") + ")");

  if (needsWriteDown) {
    console.log("");
    console.log("NRV < Cost: Inventory write-down required (NFRS IAS 2)");
    console.log("Write-down amount: " + formatNPR(writeDown));
    console.log("");
    console.log("Journal Entry:");
    console.log("  Dr. Inventory Write-down Expense (71XX)  " + formatNPR(writeDown).replace("NPR ", ""));
    console.log("  Cr. Inventory (2130)                     " + formatNPR(writeDown).replace("NPR ", ""));
  } else {
    console.log("");
    console.log("No write-down required. Inventory carried at cost.");
  }
}

// ─── CLI ────────────────────────────────────────────────────────────────────

function help() {
  console.log("Inventory Management (FIFO) — NFRS Compliant");
  console.log("");
  console.log("Usage: node scripts/inventory.js <command> [--param value]");
  console.log("");
  console.log("Commands:");
  console.log("  add     --sku <code> --name <name> --quantity N --cost <amount> [--date YYYY-MM-DD] [--category <cat>]");
  console.log("  sell    --sku <code> --quantity N --price <amount> [--date YYYY-MM-DD]");
  console.log("  adjust  --sku <code> --quantity N --reason damaged|expired|count");
  console.log("  report  Full inventory report with valuation");
  console.log("  nrv     --sku <code> --market-price <amount>");
  console.log("");
  console.log("All amounts in NPR rupees (e.g., --cost 85000 = NPR 85,000.00). Stored internally as paisa.");
  console.log("FIFO: First In First Out — oldest stock consumed first for COGS.");
  console.log("NRV: Net Realizable Value — lower of cost/market per NFRS IAS 2.");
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
    case "sell": cmdSell(args); break;
    case "adjust": cmdAdjust(args); break;
    case "report": cmdReport(); break;
    case "nrv": cmdNRV(args); break;
    default: fail("unknown command: " + cmd + ". Run: node scripts/inventory.js --help");
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  cmdAdd, cmdSell, cmdAdjust, cmdReport, cmdNRV,
  formatNPR, parseAmount, roundDiv, loadData, saveData,
};
