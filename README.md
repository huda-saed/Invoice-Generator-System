# Invoice Generator System

A clean invoice manager built with HTML, CSS and vanilla JavaScript. No frameworks, no build step. All data is saved in your browser with `localStorage`.

## Features
- Create, edit and delete invoices (with delete confirmation)
- Company name, logo, address, phone and email (remembered for your next invoice)
- Customer name, address, phone and email
- Multiple line items with quantity and unit price
- Automatic subtotal, discount, tax and grand total (6 currencies)
- Unique invoice numbers (`INV-2026-0001`, `INV-2026-0002`, ...) and invoice date
- Payment status: Paid, Unpaid, Pending
- Print or download as PDF
- Search by invoice number or customer; filter by status; sort by date or amount
- Dashboard: total invoices, revenue, paid and unpaid counts
- Responsive on mobile and desktop

## Run it
### Option 1: Open the file
Double-click `index.html`.

### Option 2: VS Code + Live Server
1. Install [VS Code](https://code.visualstudio.com/).
2. Install the **Live Server** extension (Ritwick Dey).
3. Choose **File > Open Folder** and select `Invoice-Generator-System`.
4. Right-click `index.html` and choose **Open with Live Server**.
5. The app opens at `http://127.0.0.1:5500`.

## Download as PDF
Open an invoice, click **Download PDF**, and in the print window set the destination to **Save as PDF**. Only the invoice is printed, not the app around it.

## How totals work
1. Subtotal = sum of quantity × unit price
2. Discount = subtotal × discount %
3. Tax = (subtotal − discount) × tax %
4. Grand total = subtotal − discount + tax

## Notes
- Revenue counts **Paid** invoices only, grouped by currency.
- Data lives in this browser only. Clearing site data removes it.
- Logos are resized to 300px wide to keep storage small.

## Upload to GitHub
```bash
git init && git add . && git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<you>/Invoice-Generator-System.git
git push -u origin main
```
