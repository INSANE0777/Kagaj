#!/usr/bin/env node

/**
 * Tests for the Nepal tax calculator (calc.js) — FY 2082/83.
 * Run: node scripts/test-calc.js
 */

const { formatNPR, parseAmount, roundDiv } = require("./calc.js");

let passed = 0;
let failed = 0;

function assert(condition, msg) {
  if (condition) { passed++; console.log("  PASS: " + msg); }
  else { failed++; console.log("  FAIL: " + msg); }
}

// ─── Helpers ────────────────────────────────────────────────────────────────

console.log("Testing formatNPR...");
assert(formatNPR(0n) === "NPR 0.00", "zero");
assert(formatNPR(100n) === "NPR 1.00", "one rupee");
assert(formatNPR(10000n) === "NPR 100.00", "one hundred");
assert(formatNPR(40000000n) === "NPR 4,00,000.00", "four lakh");
assert(formatNPR(-5000n) === "-NPR 50.00", "negative");
assert(formatNPR(12345678900n) === "NPR 12,34,56,789.00", "large number");

console.log("\nTesting parseAmount...");
assert(parseAmount("1000", "test") === 100000n, "integer amount");
assert(parseAmount("1000.50", "test") === 100050n, "decimal amount");
assert(parseAmount("100000", "test") === 10000000n, "one lakh");

console.log("\nTesting roundDiv...");
assert(roundDiv(7n, 2n) === 4n, "7/2 = 4");
assert(roundDiv(5n, 2n) === 3n, "5/2 = 3");
assert(roundDiv(3n, 2n) === 2n, "3/2 = 2");
assert(roundDiv(1n, 2n) === 1n, "1/2 = 1");
assert(roundDiv(10n, 3n) === 3n, "10/3 = 3");

// ─── Summary ────────────────────────────────────────────────────────────────

console.log("\n" + "=".repeat(40));
console.log("Results: " + passed + " passed, " + failed + " failed");
if (failed > 0) process.exit(1);
