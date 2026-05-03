#!/usr/bin/env node
/**
 * PDF Generator for Kagaj Accounting System
 *
 * Reads HTML/Markdown templates from templates/, fills placeholders from company.json,
 * outputs PDF to output/.
 *
 * Uses puppeteer for HTML→PDF and marked for markdown→HTML→PDF.
 *
 * Usage:
 *   node scripts/generate-pdfs.js [--template financial-statements]
 *   node scripts/generate-pdfs.js --template invoice --company company.json
 *   node scripts/generate-pdfs.js --all
 *
 * Requirements:
 *   npm install puppeteer marked
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TEMPLATES_DIR = path.join(ROOT, 'templates');
const OUTPUT_DIR = path.join(ROOT, 'output');
const COMPANY_FILE = path.join(ROOT, 'company.json');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function loadCompany() {
  if (!fs.existsSync(COMPANY_FILE)) {
    console.error(`Company file not found: ${COMPANY_FILE}`);
    console.error('Copy company.example.json to company.json and fill in your details.');
    process.exit(1);
  }
  return JSON.parse(fs.readFileSync(COMPANY_FILE, 'utf8'));
}

function flattenObject(obj, prefix = '') {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value, fullKey));
    } else {
      result[fullKey] = value;
    }
  }
  return result;
}

function fillTemplate(content, variables) {
  let result = content;
  for (const [key, value] of Object.entries(variables)) {
    const pattern = new RegExp(`\\{\\{${key.replace(/\./g, '\\.')}\\}\\}`, 'g');
    result = result.replace(pattern, value ?? '');
  }
  return result;
}

function ensureOutputDir() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }
}

// ---------------------------------------------------------------------------
// Template discovery
// ---------------------------------------------------------------------------

function findTemplates(filterName) {
  const templates = [];

  function walk(dir, relative = '') {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const relPath = path.join(relative, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath, relPath);
      } else if (entry.name.endsWith('.html') || entry.name.endsWith('.md')) {
        if (!filterName || relPath.includes(filterName)) {
          templates.push({ fullPath, relPath, name: path.basename(entry.name, path.extname(entry.name)) });
        }
      }
    }
  }

  walk(TEMPLATES_DIR);
  return templates;
}

// ---------------------------------------------------------------------------
// Markdown → HTML (uses marked if available, falls back to simple conversion)
// ---------------------------------------------------------------------------

function markdownToHtml(mdContent) {
  try {
    const { marked } = require('marked');
    return marked(mdContent);
  } catch {
    // Fallback: very basic markdown→HTML
    return mdContent
      .split('\n')
      .map(line => {
        if (line.startsWith('# ')) return `<h1>${line.slice(2)}</h1>`;
        if (line.startsWith('## ')) return `<h2>${line.slice(3)}</h2>`;
        if (line.startsWith('### ')) return `<h3>${line.slice(4)}</h3>`;
        if (line.startsWith('- ')) return `<li>${line.slice(2)}</li>`;
        if (line.trim() === '') return '<br/>';
        return `<p>${line}</p>`;
      })
      .join('\n');
  }
}

// ---------------------------------------------------------------------------
// PDF generation
// ---------------------------------------------------------------------------

async function generatePdf(htmlContent, outputPath) {
  try {
    const puppeteer = require('puppeteer');
    const browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    await page.pdf({
      path: outputPath,
      format: 'A4',
      margin: { top: '20mm', bottom: '20mm', left: '15mm', right: '15mm' },
      printBackground: true,
    });
    await browser.close();
    console.log(`  PDF generated: ${outputPath}`);
  } catch (err) {
    if (err.code === 'MODULE_NOT_FOUND') {
      console.warn('  puppeteer not installed — writing HTML instead of PDF');
      const htmlPath = outputPath.replace(/\.pdf$/, '.html');
      fs.writeFileSync(htmlPath, htmlContent, 'utf8');
      console.log(`  HTML generated: ${htmlPath}`);
    } else {
      throw err;
    }
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const args = process.argv.slice(2);
  let templateFilter = null;
  let generateAll = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--template' && args[i + 1]) {
      templateFilter = args[++i];
    } else if (args[i] === '--all') {
      generateAll = true;
    } else if (args[i] === '--help') {
      console.log('Usage: node scripts/generate-pdfs.js [--template <name>] [--all]');
      console.log('  --template <name>  Filter templates by name (e.g., financial-statements)');
      console.log('  --all              Generate PDFs for all templates');
      process.exit(0);
    }
  }

  if (!templateFilter && !generateAll) {
    console.log('No template specified. Use --template <name> or --all');
    console.log('Available templates:');
    findTemplates().forEach(t => console.log(`  ${t.relPath}`));
    process.exit(0);
  }

  const company = loadCompany();
  const variables = flattenObject(company);

  // Add computed variables
  const today = new Date();
  variables['date.ad'] = today.toISOString().split('T')[0];
  variables['date.today'] = variables['date.ad'];
  variables['year.current'] = String(today.getFullYear());

  ensureOutputDir();

  const templates = findTemplates(templateFilter);
  if (templates.length === 0) {
    console.error(`No templates found matching: ${templateFilter}`);
    process.exit(1);
  }

  console.log(`Generating PDFs for ${templates.length} template(s)...\n`);

  for (const template of templates) {
    console.log(`Processing: ${template.relPath}`);
    const raw = fs.readFileSync(template.fullPath, 'utf8');

    let html;
    if (template.fullPath.endsWith('.md')) {
      html = markdownToHtml(raw);
    } else {
      html = raw;
    }

    // Wrap in full HTML document if not already
    if (!html.trim().toLowerCase().startsWith('<!doctype')) {
      html = `<!DOCTYPE html>
<html lang="ne">
<head>
  <meta charset="UTF-8">
  <title>${template.name}</title>
  <style>
    body { font-family: 'Noto Sans Devanagari', Arial, sans-serif; font-size: 12px; margin: 20px; }
    table { width: 100%; border-collapse: collapse; margin: 10px 0; }
    th, td { border: 1px solid #333; padding: 6px 8px; text-align: left; }
    th { background-color: #f0f0f0; font-weight: bold; }
    h1 { font-size: 18px; border-bottom: 2px solid #333; padding-bottom: 5px; }
    h2 { font-size: 14px; margin-top: 20px; }
    .header { text-align: center; margin-bottom: 20px; }
    .footer { margin-top: 30px; font-size: 10px; text-align: center; }
  </style>
</head>
<body>
${html}
</body>
</html>`;
    }

    html = fillTemplate(html, variables);

    const outputFile = path.join(OUTPUT_DIR, `${template.name}.pdf`);
    await generatePdf(html, outputFile);
  }

  console.log('\nDone.');
}

main().catch(err => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
