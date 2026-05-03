# Financial Statements (आर्थिक विवरण)

**{{company.company_name_english}}** (Nepali: {{company.company_name_nepali}})
**PAN:** {{company.pan_number}}
**For the year ended Ashar end {{company.fiscal_year.year_bs}}**

---

## 1. Balance Sheet (ब्यालेन्स शीट)

### Non-Current Assets
| | NPR |
|---|---|
| Property, Plant and Equipment | {{assets.ppe}} |
| Intangible Assets | {{assets.intangible}} |
| Long-term Investments | {{assets.lt_investments}} |
| **Total Non-Current Assets** | **{{assets.total_nc}}** |

### Current Assets
| | NPR |
|---|---|
| Inventories | {{assets.inventory}} |
| Trade Receivables | {{assets.receivables}} |
| Cash and Cash Equivalents | {{assets.cash}} |
| Other Current Assets | {{assets.other_current}} |
| **Total Current Assets** | **{{assets.total_c}}** |

### **Total Assets** | **{{assets.total}}**

### Equity
| | NPR |
|---|---|
| Paid-up Capital | {{equity.capital}} |
| Retained Earnings | {{equity.retained}} |
| Reserves | {{equity.reserves}} |
| **Total Equity** | **{{equity.total}}** |

### Non-Current Liabilities
| | NPR |
|---|---|
| Long-term Borrowings | {{liabilities.lt_borrowings}} |
| Long-term Provisions | {{liabilities.lt_provisions}} |
| **Total Non-Current Liabilities** | **{{liabilities.total_nc}}** |

### Current Liabilities
| | NPR |
|---|---|
| Trade Payables | {{liabilities.payables}} |
| Tax Liabilities | {{liabilities.tax}} |
| Short-term Borrowings | {{liabilities.st_borrowings}} |
| Other Current Liabilities | {{liabilities.other_current}} |
| **Total Current Liabilities** | **{{liabilities.total_c}}** |

### **Total Equity and Liabilities** | **{{equity.total + liabilities.total}}**

---

## 2. Profit & Loss Statement (नाफा नोक्सान)

| | NPR |
|---|---|
| Revenue from Operations | {{pnl.revenue}} |
| Cost of Goods Sold | {{pnl.cogs}} |
| **Gross Profit** | **{{pnl.gross_profit}}** |
| Operating Expenses | {{pnl.operating_expenses}} |
| **Operating Profit** | **{{pnl.operating_profit}}** |
| Other Income | {{pnl.other_income}} |
| Other Expenses | {{pnl.other_expenses}} |
| **Profit Before Tax** | **{{pnl.pbt}}** |
| Income Tax Expense | {{pnl.tax}} |
| **Net Profit** | **{{pnl.net_profit}}** |

---

## 3. Cash Flow Statement (नगद प्रवाह)

### Operating Activities
| | NPR |
|---|---|
| Net Profit | {{cf.net_profit}} |
| Add: Depreciation | {{cf.depreciation}} |
| Changes in Working Capital | {{cf.working_capital}} |
| **Net Cash from Operations** | **{{cf.operations}}** |

### Investing Activities
| | NPR |
|---|---|
| Purchase of Fixed Assets | {{cf.asset_purchase}} |
| Sale of Investments | {{cf.investment_sale}} |
| **Net Cash from Investing** | **{{cf.investing}}** |

### Financing Activities
| | NPR |
|---|---|
| Borrowings | {{cf.borrowings}} |
| Dividends Paid | {{cf.dividends}} |
| **Net Cash from Financing** | **{{cf.financing}}** |

### **Net Change in Cash** | **{{cf.net_change}}** |
### Opening Cash Balance | {{cf.opening}} |
### Closing Cash Balance | {{cf.closing}} |

---

*Prepared in accordance with Nepal Financial Reporting Standards (NFRS)*
