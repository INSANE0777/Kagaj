#!/usr/bin/env node

/**
 * Fills HTML template placeholders with company.json data.
 *
 * Usage:
 *   node scripts/fill-templates.js --template vat-return [--output output/]
 *
 * Supported templates:
 *   vat-return        -> templates/vat-return.html
 *   income-tax-return -> templates/income-tax-return.html
 *   invoice           -> templates/invoicing/invoice.html
 *   credit-note       -> templates/invoicing/credit-note.html
 *
 * Replaces all {{key}} placeholders in the template with values from
 * company.json flattened into dot-notation keys (e.g. company.pan_number).
 * Section tags {{#...}}...{{/...}} and {{@index}} are left as-is.
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

var TEMPLATE_MAP = {
  "vat-return": "templates/vat-return.html",
  "income-tax-return": "templates/income-tax-return.html",
  "invoice": "templates/invoicing/invoice.html",
  "credit-note": "templates/invoicing/credit-note.html",
};

function loadJSON(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error("Error: file not found: " + filePath);
    process.exit(1);
  }
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

/**
 * Flatten a nested object into dot-notation keys.
 * Arrays are expanded by index (e.g. bank_accounts.0.bank_name).
 * Example: { a: { b: 1 }, c: [10, 20] } -> { "a.b": 1, "c.0": 10, "c.1": 20 }
 */
function flatten(obj, prefix) {
  prefix = prefix || "";
  var result = {};

  if (obj === null || obj === undefined || typeof obj !== "object") {
    result[prefix] = obj;
    return result;
  }

  if (Array.isArray(obj)) {
    for (var i = 0; i < obj.length; i++) {
      var childPrefix = prefix ? prefix + "." + i : String(i);
      var childResult = flatten(obj[i], childPrefix);
      for (var key in childResult) {
        result[key] = childResult[key];
      }
    }
    return result;
  }

  for (var key in obj) {
    if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;
    var fullKey = prefix ? prefix + "." + key : key;
    var value = obj[key];

    if (value !== null && typeof value === "object") {
      var childResult = flatten(value, fullKey);
      for (var childKey in childResult) {
        result[childKey] = childResult[childKey];
      }
    } else {
      result[fullKey] = value;
    }
  }

  return result;
}

function parseArgs(argv) {
  var args = {};
  for (var i = 0; i < argv.length; i++) {
    if (argv[i] === "--template" && argv[i + 1]) { args.template = argv[++i]; }
    if (argv[i] === "--output" && argv[i + 1]) { args.output = argv[++i]; }
  }
  return args;
}

function main() {
  var args = parseArgs(process.argv.slice(2));

  if (!args.template) {
    console.error("Usage: node scripts/fill-templates.js --template <name> [--output <dir>]");
    console.error("\nAvailable templates:");
    for (var name in TEMPLATE_MAP) {
      console.error("  " + name + " -> " + TEMPLATE_MAP[name]);
    }
    process.exit(1);
  }

  var templatePath = TEMPLATE_MAP[args.template];
  if (!templatePath) {
    console.error("Error: Unknown template '" + args.template + "'");
    console.error("Available: " + Object.keys(TEMPLATE_MAP).join(", "));
    process.exit(1);
  }

  var outputDir = args.output || path.join(ROOT, "output");
  var companyPath = path.join(ROOT, "company.json");
  if (!fs.existsSync(companyPath)) {
    var exPath = path.join(ROOT, "company.example.json");
    if (fs.existsSync(exPath)) {
      console.warn("Warning: using company.example.json (create company.json with your details)");
      companyPath = exPath;
    } else {
      console.error("Error: company.json not found.");
      process.exit(1);
    }
  }

  var company = loadJSON(companyPath);
  var templateFullPath = path.join(ROOT, templatePath);

  if (!fs.existsSync(templateFullPath)) {
    console.error("Error: Template not found at " + templateFullPath);
    process.exit(1);
  }

  var template = fs.readFileSync(templateFullPath, "utf-8");

  // Flatten company.json into dot-notation keys
  // The templates use both "company.X" and bare "X" placeholders
  var flat = flatten(company, "company");

  // Also add top-level keys without the "company." prefix
  // so that both {{company.pan_number}} and {{pan_number}} resolve
  var bare = flatten(company);
  for (var k in bare) {
    if (!Object.prototype.hasOwnProperty.call(flat, k)) {
      flat[k] = bare[k];
    }
  }

  // Replace {{key}} placeholders, skipping section tags and index refs
  // Matches {{some.key}} but not {{#...}}, {{/...}}, {{^...}}, {{&...}}, {{.}}, {{@...}}
  var output = template.replace(/\{\{([^#\/\^&@.\s!][^}]*)\}\}/g, function (match, key) {
    key = key.trim();
    if (Object.prototype.hasOwnProperty.call(flat, key)) {
      var val = flat[key];
      return val !== null && val !== undefined ? String(val) : "";
    }
    // Return original placeholder if no match (could be runtime data like sales.total)
    return match;
  });

  fs.mkdirSync(outputDir, { recursive: true });
  var outFileName = args.template + ".html";
  var outPath = path.join(outputDir, outFileName);
  fs.writeFileSync(outPath, output, "utf-8");
  console.log("Generated: " + outPath);
}

if (require.main === module) {
  main();
}

module.exports = { flatten };
