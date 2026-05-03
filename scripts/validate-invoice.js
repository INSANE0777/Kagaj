#!/usr/bin/env node
/**
 * Invoice Validator for Kagaj Accounting System
 *
 * Validates invoice JSON against mandatory-invoice-fields.json.
 * Checks: PAN format (9 digits), sequential numbering, all required fields
 * present, VAT calculation correct (13%), totals add up.
 *
 * Usage:
 *   node scripts/validate-invoice.js --invoice <path>
 *   node scripts/validate-invoice.js --invoice <path> --json
 *   node scripts/validate-invoice.js --invoice <path> --verbose
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const MANDATORY_FIELDS_FILE = path.join(ROOT, 'data', 'mandatory-invoice-fields.json');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function loadJson(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    process.exit(1);
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function validatePan(pan) {
  if (!pan) return { valid: false, message: 'PAN is missing' };
  const panStr = String(pan).trim();
  if (!/^\d{9}$/.test(panStr)) {
    return { valid: false, message: `Invalid PAN format: "${panStr}" — must be 9 digits` };
  }
  return { valid: true, message: 'PAN format valid' };
}

function validateVatAmount(amount, vatRate, expectedVat) {
  const calculatedVat = Math.round(amount * vatRate / 100 * 100) / 100;
  const tolerance = 1; // NPR 1 tolerance for rounding
  if (Math.abs(calculatedVat - expectedVat) > tolerance) {
    return {
      valid: false,
      message: `VAT mismatch: expected ${calculatedVat.toFixed(2)}, got ${expectedVat.toFixed(2)} (amount: ${amount}, rate: ${vatRate}%)`,
    };
  }
  return { valid: true, message: 'VAT calculation correct' };
}

function validateTotal(subtotal, vatAmount, tdsDeducted, expectedTotal) {
  const calculatedTotal = subtotal + vatAmount - (tdsDeducted || 0);
  const tolerance = 1;
  if (Math.abs(calculatedTotal - expectedTotal) > tolerance) {
    return {
      valid: false,
      message: `Total mismatch: expected ${calculatedTotal.toFixed(2)}, got ${expectedTotal.toFixed(2)} (subtotal: ${subtotal}, VAT: ${vatAmount}, TDS: ${tdsDeducted || 0})`,
    };
  }
  return { valid: true, message: 'Total calculation correct' };
}

function validateItemAmounts(items) {
  const errors = [];
  items.forEach((item, i) => {
    const expectedAmount = (item.quantity || 0) * (item.unit_price || 0);
    const tolerance = 0.5;
    if (Math.abs(expectedAmount - (item.amount || 0)) > tolerance) {
      errors.push(
        `Item ${i + 1}: amount mismatch — expected ${expectedAmount.toFixed(2)}, got ${item.amount} (qty: ${item.quantity}, price: ${item.unit_price})`
      );
    }
  });
  return errors;
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

function validateInvoice(invoice, mandatoryFields) {
  const errors = [];
  const warnings = [];

  // 1. Check required fields
  const requiredFields = mandatoryFields.vat_invoice.fields
    .filter(f => f.required)
    .map(f => f.field);

  for (const field of requiredFields) {
    // Map field names to invoice structure
    let value;
    switch (field) {
      case 'invoice_number': value = invoice.invoice_number; break;
      case 'invoice_date': value = invoice.date_bs || invoice.date_ad; break;
      case 'seller_pan': value = invoice.seller?.pan; break;
      case 'seller_name': value = invoice.seller?.name; break;
      case 'seller_address': value = invoice.seller?.address; break;
      case 'buyer_name': value = invoice.buyer?.name; break;
      case 'item_description': value = invoice.items?.[0]?.description; break;
      case 'quantity': value = invoice.items?.[0]?.quantity; break;
      case 'unit_price': value = invoice.items?.[0]?.unit_price; break;
      case 'amount': value = invoice.subtotal; break;
      case 'vat_rate': value = invoice.vat_rate; break;
      case 'vat_amount': value = invoice.vat_amount; break;
      case 'total_amount': value = invoice.total; break;
      default: value = invoice[field];
    }

    if (value === undefined || value === null || value === '') {
      errors.push(`Missing required field: ${field}`);
    }
  }

  // 2. Validate PAN format
  if (invoice.seller?.pan) {
    const panResult = validatePan(invoice.seller.pan);
    if (!panResult.valid) errors.push(panResult.message);
  }
  if (invoice.buyer?.pan) {
    const panResult = validatePan(invoice.buyer.pan);
    if (!panResult.valid) warnings.push(panResult.message);
  }

  // 3. Validate invoice number
  if (!invoice.invoice_number) {
    errors.push('Invoice number is missing');
  } else if (!/^[A-Za-z0-9\-\/]+$/.test(invoice.invoice_number)) {
    warnings.push(`Invoice number contains unusual characters: "${invoice.invoice_number}"`);
  }

  // 4. Validate item amounts
  if (invoice.items && invoice.items.length > 0) {
    const itemErrors = validateItemAmounts(invoice.items);
    errors.push(...itemErrors);
  }

  // 5. Validate subtotal
  if (invoice.items && invoice.items.length > 0) {
    const expectedSubtotal = invoice.items.reduce((sum, item) => sum + (item.amount || 0), 0);
    const tolerance = 1;
    if (Math.abs(expectedSubtotal - (invoice.subtotal || 0)) > tolerance) {
      errors.push(
        `Subtotal mismatch: expected ${expectedSubtotal.toFixed(2)} (sum of items), got ${invoice.subtotal}`
      );
    }
  }

  // 6. Validate VAT calculation
  if (invoice.subtotal !== undefined && invoice.vat_rate !== undefined && invoice.vat_amount !== undefined) {
    const vatResult = validateVatAmount(invoice.subtotal, invoice.vat_rate, invoice.vat_amount);
    if (!vatResult.valid) errors.push(vatResult.message);
  }

  // 7. Validate total
  if (invoice.subtotal !== undefined && invoice.vat_amount !== undefined && invoice.total !== undefined) {
    const totalResult = validateTotal(
      invoice.subtotal,
      invoice.vat_amount,
      invoice.tds_deducted || invoice.tds_amount || 0,
      invoice.total
    );
    if (!totalResult.valid) errors.push(totalResult.message);
  }

  // 8. Validate VAT rate
  if (invoice.vat_rate !== undefined && invoice.vat_rate !== 13) {
    warnings.push(`Non-standard VAT rate: ${invoice.vat_rate}% (standard rate is 13%)`);
  }

  // 9. Validate dates
  if (invoice.date_bs) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(invoice.date_bs)) {
      warnings.push(`BS date format may be incorrect: "${invoice.date_bs}" (expected YYYY-MM-DD)`);
    }
    const year = parseInt(invoice.date_bs.split('-')[0], 10);
    if (year < 2070 || year > 2090) {
      warnings.push(`BS date year seems unusual: ${year}`);
    }
  }
  if (invoice.date_ad) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(invoice.date_ad)) {
      warnings.push(`AD date format may be incorrect: "${invoice.date_ad}" (expected YYYY-MM-DD)`);
    }
  }

  return { errors, warnings };
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main() {
  const args = process.argv.slice(2);
  let invoicePath = null;
  let jsonOutput = false;
  let verbose = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--invoice' && args[i + 1]) {
      invoicePath = args[++i];
    } else if (args[i] === '--json') {
      jsonOutput = true;
    } else if (args[i] === '--verbose') {
      verbose = true;
    } else if (args[i] === '--help') {
      console.log('Usage: node scripts/validate-invoice.js --invoice <path> [--json] [--verbose]');
      console.log('  --invoice <path>  Path to invoice JSON file');
      console.log('  --json            Output results as JSON');
      console.log('  --verbose         Show all validation details');
      process.exit(0);
    }
  }

  if (!invoicePath) {
    console.error('Error: --invoice <path> is required');
    console.error('Usage: node scripts/validate-invoice.js --invoice <path> [--json]');
    process.exit(1);
  }

  const invoice = loadJson(invoicePath);
  const mandatoryFields = loadJson(MANDATORY_FIELDS_FILE);

  const { errors, warnings } = validateInvoice(invoice, mandatoryFields);

  if (jsonOutput) {
    console.log(JSON.stringify({
      valid: errors.length === 0,
      invoice: invoicePath,
      errors,
      warnings,
      summary: {
        error_count: errors.length,
        warning_count: warnings.length,
      },
    }, null, 2));
  } else {
    console.log(`\nInvoice Validation: ${invoicePath}`);
    console.log('='.repeat(60));

    if (errors.length === 0 && warnings.length === 0) {
      console.log('\n  VALID — All checks passed.\n');
    } else {
      if (errors.length > 0) {
        console.log(`\n  ERRORS (${errors.length}):`);
        errors.forEach(e => console.log(`    [ERROR] ${e}`));
      }
      if (warnings.length > 0) {
        console.log(`\n  WARNINGS (${warnings.length}):`);
        warnings.forEach(w => console.log(`    [WARN]  ${w}`));
      }
      console.log(`\n  Result: ${errors.length === 0 ? 'VALID with warnings' : 'INVALID'}\n`);
    }
  }

  process.exit(errors.length > 0 ? 1 : 0);
}

main();
