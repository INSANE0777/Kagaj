# Integrations

## Bank Statement Parser (V1)

`bank-statement.js` parses CSV bank statements from major Nepali banks.

### Supported Banks

| Bank | Format |
|------|--------|
| Nabil Bank | Date, Description, Cheque, Debit, Credit, Balance |
| NIC Asia | Date, Description, Reference, Debit, Credit, Balance |
| Global IME | Transaction Date, Value Date, Description, Debit, Credit, Balance |
| Everest Bank | Date, Particulars, Cheque No, Debit, Credit, Balance |
| Generic | Auto-detects columns from header row |

### Usage

```bash
node integrations/bank-statement.js data/transactions/statement.csv --bank nabil
node integrations/bank-statement.js data/transactions/statement.csv --bank generic
```

Output: JSON array of transactions for bank reconciliation.

### Bank Reconciliation Workflow

1. Download bank statement CSV from your bank's internet banking portal
2. Save to `data/transactions/`
3. Run: `node integrations/bank-statement.js data/transactions/statement.csv --bank <your-bank>`
4. Compare with journal entries in `data/journal-entries.json`
5. Identify unmatched transactions

## Digital Wallets: eSewa & Khalti (IME Khalti)

`digital-wallet.js` parses transaction exports from Nepal's two major digital wallets.

### Supported Wallets

| Wallet | Export Format | How to Export |
|--------|-------------|---------------|
| **eSewa** | CSV | App → Transaction History → Download CSV |
| **Khalti (IME Khalti)** | CSV | App → Transaction History → Export |

### eSewa CSV Format
```
Date, Time, Transaction ID, Particulars, Type (CR/DR), Amount, Status, Balance
```

### Khalti CSV Format
```
Date, Time, Transaction ID, Description, Debit, Credit, Balance
```

### Usage

```bash
# Auto-detect wallet from filename
node integrations/digital-wallet.js data/transactions/esewa-export.csv

# Specify wallet
node integrations/digital-wallet.js transactions.csv --wallet esewa
node integrations/digital-wallet.js transactions.csv --wallet khalti

# JSON output (for piping to other scripts)
node integrations/digital-wallet.js transactions.csv --wallet khalti --json
```

### Auto-Categorization

Transactions are automatically categorized by description keywords:

| Category | Account Code | Examples |
|----------|-------------|----------|
| Utilities | 7320 | NEA electricity, Khanepani water |
| Communication | 7390 | NTC, Ncell, WorldLink internet |
| Travel | 7340 | Pathao, taxi, flight |
| Insurance | 7350 | Beema premium |
| Tax | 5310 | IRD payment, government revenue |
| Education | 7360 | School fee, college tuition |
| Meals | 7340 | Foodmandu, restaurant |
| Transfer | 2420 | Bank load, send/receive money |

### For PDF Exports

eSewa and Khalti also export PDFs. Use the agent's Read tool directly:
```
Read this eSewa transaction PDF and categorize all expenses for journal entries.
```
The agent can read PDFs without any script — no npm install needed.

## Future Integrations (V2)

- IRD e-filing API (when available)
- NepalPay payment gateway
- NEPSE broker statement import
- eSewa/Khalti transaction import
