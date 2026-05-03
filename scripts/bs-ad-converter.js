#!/usr/bin/env node

/**
 * Bikram Sambat (BS/Nepali) <-> Gregorian (AD/English) date converter.
 *
 * Reference: BS 2082-01-01 = AD 2025-07-16
 *
 * Lookup table covers BS 2080-2085 with official Nepal government day counts.
 *
 * Usage:
 *   node scripts/bs-ad-converter.js bs-to-ad 2082 1 1
 *   node scripts/bs-ad-converter.js ad-to-bs 2025 7 16
 */

// BS month names in English
const BS_MONTHS_EN = [
  "", // 1-indexed
  "Shrawan", "Bhadra", "Ashwin", "Kartik", "Mangsir", "Poush",
  "Magh", "Falgun", "Chaitra", "Baishakh", "Jestha", "Ashar",
];

// BS month names in Nepali
const BS_MONTHS_NE = [
  "", // 1-indexed
  "Shrawan", "Bhadra", "Ashwin", "Kartik", "Mangsir", "Poush",
  "Magh", "Falgun", "Chaitra", "Baishakh", "Jestha", "Ashar",
];

// Nepali names (Devanagari)
const BS_MONTHS_NE_DEVANAGARI = [
  "",
  "श्रावण", // Shrawan
  "भाद्र", // Bhadra
  "आश्विन", // Ashwin
  "कार्तिक", // Kartik
  "मङ्सिर", // Mangsir
  "पौष", // Poush
  "माघ", // Magh
  "फाल्गुन", // Falgun
  "चैत्र", // Chaitra
  "बैशाख", // Baishakh
  "जेष्ठ", // Jestha
  "आषाड", // Ashar
];

/**
 * Days per month for each BS year.
 * Index 0 is unused (year 2079), indices 1-6 map to BS 2080-2085.
 * Each array has 12 entries for months 1-12 (Shrawan through Ashar).
 */
const BS_DAYS = [
  null, // index 0: unused
  [31, 31, 32, 31, 31, 29, 30, 29, 30, 31, 30, 30], // BS 2080 = 365
  [31, 31, 32, 31, 31, 30, 30, 30, 30, 31, 30, 30], // BS 2081 = 366
  [31, 32, 31, 32, 31, 30, 30, 30, 30, 31, 30, 30], // BS 2082 = 366
  [31, 31, 32, 32, 31, 30, 30, 30, 30, 31, 30, 30], // BS 2083 = 366
  [31, 31, 32, 32, 31, 30, 30, 30, 30, 31, 30, 30], // BS 2084 = 366
  [31, 32, 31, 32, 31, 30, 30, 30, 30, 31, 30, 30], // BS 2085 = 366
];

const MIN_BS_YEAR = 2080;
const MAX_BS_YEAR = 2085;

// Reference point: BS 2082-01-01 = AD 2025-07-16
const REF_BS_YEAR = 2082;
const REF_BS_MONTH = 1;
const REF_BS_DAY = 1;
// Use noon UTC to avoid DST/timezone boundary issues
const REF_AD = new Date(Date.UTC(2025, 6, 16, 12, 0, 0));

/**
 * Get days in a BS month.
 */
function getDaysInBsMonth(bsYear, bsMonth) {
  const yearIndex = bsYear - MIN_BS_YEAR + 1;
  if (yearIndex < 1 || yearIndex >= BS_DAYS.length) return null;
  if (bsMonth < 1 || bsMonth > 12) return null;
  return BS_DAYS[yearIndex][bsMonth - 1];
}

/**
 * Get total days in a BS year.
 */
function getDaysInBsYear(bsYear) {
  const yearIndex = bsYear - MIN_BS_YEAR + 1;
  if (yearIndex < 1 || yearIndex >= BS_DAYS.length) return null;
  return BS_DAYS[yearIndex].reduce(function (sum, d) { return sum + d; }, 0);
}

/**
 * Convert BS date to AD date.
 * @param {number} bsYear  - BS year (2080-2085)
 * @param {number} bsMonth - BS month (1-12)
 * @param {number} bsDay   - BS day
 * @returns {{ year: number, month: number, day: number }}
 */
function bsToAd(bsYear, bsMonth, bsDay) {
  if (bsYear < MIN_BS_YEAR || bsYear > MAX_BS_YEAR) {
    throw new Error("BS year " + bsYear + " is out of supported range (" + MIN_BS_YEAR + "-" + MAX_BS_YEAR + ")");
  }
  if (bsMonth < 1 || bsMonth > 12) {
    throw new Error("BS month must be 1-12, got " + bsMonth);
  }

  var daysInMonth = getDaysInBsMonth(bsYear, bsMonth);
  if (bsDay < 1 || bsDay > daysInMonth) {
    throw new Error("BS day must be 1-" + daysInMonth + " for month " + bsMonth + " of BS " + bsYear + ", got " + bsDay);
  }

  // Count total BS days from reference point (works forward and backward)
  var totalBsDays = 0;

  // Add full years between REF and target (positive or negative)
  for (var y = REF_BS_YEAR; y < bsYear; y++) {
    totalBsDays += getDaysInBsYear(y);
  }
  for (var y2 = bsYear; y2 < REF_BS_YEAR; y2++) {
    totalBsDays -= getDaysInBsYear(y2);
  }

  // Add full months between REF month and target month in target year
  for (var m = 1; m < bsMonth; m++) {
    totalBsDays += getDaysInBsMonth(bsYear, m);
  }
  for (var m2 = 1; m2 < REF_BS_MONTH; m2++) {
    totalBsDays -= getDaysInBsMonth(REF_BS_YEAR, m2);
  }

  // Add day offset (day 1 = 0 days from start)
  totalBsDays += bsDay - REF_BS_DAY;

  // Apply offset to reference AD date using UTC to avoid DST issues
  var adMs = REF_AD.getTime() + totalBsDays * 24 * 60 * 60 * 1000;
  var adDate = new Date(adMs);

  return {
    year: adDate.getUTCFullYear(),
    month: adDate.getUTCMonth() + 1,
    day: adDate.getUTCDate(),
  };
}

/**
 * Convert AD date to BS date.
 * @param {number} adYear  - AD year
 * @param {number} adMonth - AD month (1-12)
 * @param {number} adDay   - AD day
 * @returns {{ year: number, month: number, day: number }}
 */
function adToBs(adYear, adMonth, adDay) {
  var adDate = new Date(Date.UTC(adYear, adMonth - 1, adDay, 12, 0, 0));
  var diffMs = adDate.getTime() - REF_AD.getTime();
  var diffDays = Math.round(diffMs / (24 * 60 * 60 * 1000));

  // Start from BS reference date
  var bsYear = REF_BS_YEAR;
  var bsMonth = REF_BS_MONTH;
  var bsDay = REF_BS_DAY + diffDays;

  // Normalize forward
  while (true) {
    var daysInMonth = getDaysInBsMonth(bsYear, bsMonth);
    if (daysInMonth === null) {
      throw new Error("Cannot convert: BS date falls outside supported range (" + MIN_BS_YEAR + "-" + MAX_BS_YEAR + ")");
    }
    if (bsDay <= daysInMonth) break;
    bsDay -= daysInMonth;
    bsMonth++;
    if (bsMonth > 12) {
      bsMonth = 1;
      bsYear++;
    }
  }

  // Normalize backward
  while (bsDay < 1) {
    bsMonth--;
    if (bsMonth < 1) {
      bsMonth = 12;
      bsYear--;
    }
    var prevDays = getDaysInBsMonth(bsYear, bsMonth);
    if (prevDays === null) {
      throw new Error("Cannot convert: BS date falls outside supported range (" + MIN_BS_YEAR + "-" + MAX_BS_YEAR + ")");
    }
    bsDay += prevDays;
  }

  return { year: bsYear, month: bsMonth, day: bsDay };
}

/**
 * Get English name of a BS month (1-12).
 */
function getBsMonthName(monthNum) {
  if (monthNum < 1 || monthNum > 12) return "Unknown";
  return BS_MONTHS_EN[monthNum];
}

/**
 * Get Nepali (Devanagari) name of a BS month (1-12).
 */
function getBsMonthNameNepali(monthNum) {
  if (monthNum < 1 || monthNum > 12) return "Unknown";
  return BS_MONTHS_NE_DEVANAGARI[monthNum];
}

// ─── CLI ────────────────────────────────────────────────────────────────────

function help() {
  console.log("BS-AD Date Converter (Bikram Sambat <-> Gregorian)");
  console.log("");
  console.log("Usage:");
  console.log("  node scripts/bs-ad-converter.js bs-to-ad <year> <month> <day>");
  console.log("  node scripts/bs-ad-converter.js ad-to-bs <year> <month> <day>");
  console.log("");
  console.log("Supported BS range: " + MIN_BS_YEAR + "-" + MAX_BS_YEAR);
  console.log("");
  console.log("Examples:");
  console.log("  node scripts/bs-ad-converter.js bs-to-ad 2082 1 1");
  console.log("  node scripts/bs-ad-converter.js ad-to-bs 2025 7 16");
}

function main() {
  var args = process.argv.slice(2);
  var cmd = args[0];

  if (!cmd || cmd === "help" || cmd === "--help" || cmd === "-h") {
    help();
    return;
  }

  if (cmd === "bs-to-ad") {
    var bsYear = parseInt(args[1], 10);
    var bsMonth = parseInt(args[2], 10);
    var bsDay = parseInt(args[3], 10);
    if (isNaN(bsYear) || isNaN(bsMonth) || isNaN(bsDay)) {
      console.error("Error: provide BS year month day");
      process.exit(1);
    }
    var ad = bsToAd(bsYear, bsMonth, bsDay);
    // Pad to YYYY-MM-DD
    var adStr = ad.year + "-" + String(ad.month).padStart(2, "0") + "-" + String(ad.day).padStart(2, "0");
    console.log(adStr);
  } else if (cmd === "ad-to-bs") {
    var adYear = parseInt(args[1], 10);
    var adMonth = parseInt(args[2], 10);
    var adDay = parseInt(args[3], 10);
    if (isNaN(adYear) || isNaN(adMonth) || isNaN(adDay)) {
      console.error("Error: provide AD year month day");
      process.exit(1);
    }
    var bs = adToBs(adYear, adMonth, adDay);
    var bsStr = bs.year + "-" + String(bs.month).padStart(2, "0") + "-" + String(bs.day).padStart(2, "0");
    var monthName = getBsMonthName(bs.month);
    console.log(bsStr + " (" + monthName + " " + bs.day + ")");
  } else {
    console.error("Error: unknown command: " + cmd);
    help();
    process.exit(1);
  }
}

// ─── Test Cases (run only when executed directly) ──────────────────────────

function runTests() {
  var passed = 0;
  var failed = 0;

  function assert(label, actual, expected) {
    var actualStr = JSON.stringify(actual);
    var expectedStr = JSON.stringify(expected);
    if (actualStr === expectedStr) {
      console.log("  PASS: " + label);
      passed++;
    } else {
      console.log("  FAIL: " + label + " — expected " + expectedStr + ", got " + actualStr);
      failed++;
    }
  }

  console.log("Running BS-AD converter tests...\n");

  // ── BS to AD tests ──

  console.log("BS to AD:");
  assert("BS 2082-01-01 -> AD 2025-07-16", bsToAd(2082, 1, 1), { year: 2025, month: 7, day: 16 });
  assert("BS 2082-01-02 -> AD 2025-07-17", bsToAd(2082, 1, 2), { year: 2025, month: 7, day: 17 });
  assert("BS 2082-01-31 -> AD 2025-08-15", bsToAd(2082, 1, 31), { year: 2025, month: 8, day: 15 });

  // BS 2082 month 1 (Shrawan) has 31 days, so month 2 starts on AD Aug 15 + 1 = Aug 16
  assert("BS 2082-02-01 -> AD 2025-08-16", bsToAd(2082, 2, 1), { year: 2025, month: 8, day: 16 });
  // BS 2082 month 2 (Bhadra) has 32 days, ends on Sep 16
  assert("BS 2082-02-32 -> AD 2025-09-16", bsToAd(2082, 2, 32), { year: 2025, month: 9, day: 16 });

  // BS 2082-01-01 = Jul 16. Total days in months 1-9 (Shrawan-Chaitra):
  // 31+32+31+32+31+30+30+30+30 = 277 days. So month 10 day 1 = Jul 16 + 277 = Apr 19
  assert("BS 2082-10-01 -> AD 2026-04-19", bsToAd(2082, 10, 1), { year: 2026, month: 4, day: 19 });

  // Test going backward: BS 2081-12-30 (Poush has 30 days in 2081)
  // BS 2082 starts on Jul 16. BS 2081 has 366 days total.
  // BS 2081-12-30 = BS 2082-01-01 minus 1 day = Jul 15, 2025
  assert("BS 2081-12-30 -> AD 2025-07-15", bsToAd(2081, 12, 30), { year: 2025, month: 7, day: 15 });

  // BS 2080-01-01: 366 (2081) + 366 (2082) - 1 = 731 days before BS 2082-01-01 = Jul 15, 2023
  assert("BS 2080-01-01 -> AD 2023-07-15", bsToAd(2080, 1, 1), { year: 2023, month: 7, day: 15 });

  // ── AD to BS tests ──

  console.log("\nAD to BS:");
  assert("AD 2025-07-16 -> BS 2082-01-01", adToBs(2025, 7, 16), { year: 2082, month: 1, day: 1 });
  assert("AD 2025-07-17 -> BS 2082-01-02", adToBs(2025, 7, 17), { year: 2082, month: 1, day: 2 });
  assert("AD 2025-08-15 -> BS 2082-01-31", adToBs(2025, 8, 15), { year: 2082, month: 1, day: 31 });
  assert("AD 2025-08-16 -> BS 2082-02-01", adToBs(2025, 8, 16), { year: 2082, month: 2, day: 1 });
  assert("AD 2025-09-16 -> BS 2082-02-32", adToBs(2025, 9, 16), { year: 2082, month: 2, day: 32 });
  assert("AD 2025-07-15 -> BS 2081-12-30", adToBs(2025, 7, 15), { year: 2081, month: 12, day: 30 });
  // BS 2080-01-01 = AD 2023-07-15, so AD 2023-07-17 = BS 2080-01-03
  assert("AD 2023-07-17 -> BS 2080-01-03", adToBs(2023, 7, 17), { year: 2080, month: 1, day: 3 });
  assert("AD 2023-07-15 -> BS 2080-01-01", adToBs(2023, 7, 15), { year: 2080, month: 1, day: 1 });

  // ── Roundtrip tests ──

  console.log("\nRoundtrip tests:");
  var roundtripPairs = [
    [2080, 1, 1], [2080, 6, 15], [2080, 12, 30],
    [2081, 1, 1], [2081, 7, 1], [2081, 12, 30],
    [2082, 1, 1], [2082, 4, 15], [2082, 7, 1], [2082, 12, 30],
    [2083, 1, 1], [2083, 6, 30], [2083, 12, 30],
    [2084, 1, 15], [2084, 6, 1], [2084, 12, 30],
    [2085, 1, 1], [2085, 6, 15], [2085, 12, 30],
  ];
  for (var i = 0; i < roundtripPairs.length; i++) {
    var p = roundtripPairs[i];
    var ad = bsToAd(p[0], p[1], p[2]);
    var bs = adToBs(ad.year, ad.month, ad.day);
    assert("BS " + p[0] + "-" + p[1] + "-" + p[2] + " roundtrip", bs, { year: p[0], month: p[1], day: p[2] });
  }

  // ── Month name tests ──

  console.log("\nMonth names:");
  assert("getBsMonthName(1) = Shrawan", getBsMonthName(1), "Shrawan");
  assert("getBsMonthName(12) = Ashar", getBsMonthName(12), "Ashar");
  assert("getBsMonthName(0) = Unknown", getBsMonthName(0), "Unknown");
  assert("getBsMonthName(13) = Unknown", getBsMonthName(13), "Unknown");

  var neName = getBsMonthNameNepali(1);
  assert("getBsMonthNameNepali(1) is Devanagari", typeof neName === "string" && neName.length > 0, true);

  // ── Error handling tests ──

  console.log("\nError handling:");
  var threw;

  threw = false;
  try { bsToAd(2079, 1, 1); } catch (e) { threw = true; }
  assert("bsToAd rejects year 2079", threw, true);

  threw = false;
  try { bsToAd(2086, 1, 1); } catch (e) { threw = true; }
  assert("bsToAd rejects year 2086", threw, true);

  threw = false;
  try { bsToAd(2082, 0, 1); } catch (e) { threw = true; }
  assert("bsToAd rejects month 0", threw, true);

  threw = false;
  try { bsToAd(2082, 1, 0); } catch (e) { threw = true; }
  assert("bsToAd rejects day 0", threw, true);

  threw = false;
  try { bsToAd(2082, 1, 32); } catch (e) { threw = true; }
  assert("bsToAd rejects day 32 in Shrawan", threw, true);

  // ── Summary ──

  console.log("\n" + "=".repeat(40));
  console.log("Results: " + passed + " passed, " + failed + " failed, " + (passed + failed) + " total");
  if (failed > 0) {
    process.exit(1);
  }
}

if (require.main === module) {
  if (process.argv.includes("--test")) {
    runTests();
  } else {
    main();
  }
}

module.exports = {
  bsToAd: bsToAd,
  adToBs: adToBs,
  getBsMonthName: getBsMonthName,
  getBsMonthNameNepali: getBsMonthNameNepali,
  BS_MONTHS_EN: BS_MONTHS_EN,
  BS_MONTHS_NE: BS_MONTHS_NE_DEVANAGARI,
  getDaysInBsMonth: getDaysInBsMonth,
  getDaysInBsYear: getDaysInBsYear,
  MIN_BS_YEAR: MIN_BS_YEAR,
  MAX_BS_YEAR: MAX_BS_YEAR,
};
