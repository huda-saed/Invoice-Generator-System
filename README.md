# 🧾 Invoice Generator System

A modern, responsive, and user-friendly Invoice Generator System built with **HTML5, CSS3, and Vanilla JavaScript**. This application helps businesses and individuals create, mannage, calculate, and track invoices with a clean and professional dashboard.

## ✨ Features

- ➕ **Create Invoices** – Generate new invoices with customer and company details.
- ✏️ **Edit Invoices** – Update existing invoice information.
- 🗑️ **Delete Invoices** – Remove invoices with delete confirmation.
- 🏢 **Company Information** – Add company name, logo, address, phone, and email.
- 👤 **Customer Details** – Manage customer names, addresses, phone numbers, and emails.
- 📦 **Multiple Line Items** – Add products or services with quantities and unit prices.
- 🧮 **Automatic Calculations** – Calculate subtotal, discount, tax, and grand total.
- 💱 **Multiple Currencies** – Support for 6 different currencies.
- 🔢 **Unique Invoice Numbers** – Automatically generate invoice numbers such as `INV-2026-0001`.
- 📅 **Invoice Dates** – Automatically assign invoice dates.
- 💳 **Payment Status** – Track invoices as Paid, Unpaid, or Pending.
- 🖨️ **Print Invoices** – Print professional invoice documents.
- 📄 **Download PDF** – Save invoices as PDF files.
- 🔍 **Search Invoices** – Search by invoice number or customer name.
- 🎯 **Filtering** – Filter invoices by payment status.
- 🔃 **Sorting** – Sort invoices by date or amount.
- 📊 **Dashboard Statistics** – View total invoices, revenue, paid and unpaid counts.
- 💾 **Local Storage** – Automatically save invoice data in the browser.
- 📱 **Responsive Design** – Works on desktop, tablet, and mobile devices.

## 🛠️ Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript
- Browser Local Storage
- Browser Print / Save as PDF

## 📁 Project Structure

```text
Invoice-Generator-System/
│
├── index.html
├── style.css
├── script.js
├── README.md
└── .gitignore
```

## 🚀 Getting Started

### Option 1: Open Directly

1. Download or clone the project.
2. Open the `Invoice-Generator-System` folder.
3. Double-click `index.html`.
4. The application will open in your default browser.

### Option 2: Using VS Code Live Server

1. Install [Visual Studio Code](https://code.visualstudio.com/).
2. Install the **Live Server** extension by Ritwick Dey.
3. Open VS Code.
4. Select **File → Open Folder**.
5. Choose the `Invoice-Generator-System` folder.
6. Right-click `index.html`.
7. Select **Open with Live Server**.

The application will open at:

```text
http://127.0.0.1:5500
```

## 💻 Installation

Clone the repository:

```bash
git clone https://github.com/your-username/Invoice-Generator-System.git
```

Navigate to the project folder:

```bash
cd Invoice-Generator-System
```

Open `index.html` in your browser or use Live Server.

## 📄 Download Invoice as PDF

1. Open the Invoice Generator System.
2. Create or select an invoice.
3. Click **Download PDF**.
4. In the print window, select **Save as PDF**.
5. Choose your preferred folder and save the invoice.

Only the invoice document is included in the PDF, not the application dashboard.

## 🧮 How Invoice Calculations Work

The system automatically calculates invoice totals using the following formulas:

1. **Subtotal** = Sum of (Quantity × Unit Price)
2. **Discount** = Subtotal × Discount Percentage
3. **Tax** = (Subtotal − Discount) × Tax Percentage
4. **Grand Total** = Subtotal − Discount + Tax

## 📊 Dashboard

The dashboard provides an overview of invoice activities, including:

- Total invoices
- Total revenue from paid invoices
- Paid invoices
- Unpaid invoices

Revenue is calculated separately for each currency.

## 💾 Data Storage

This application uses **Browser Local Storage** to save invoice information.

- Invoices are automatically saved.
- Company details are remembered for future invoices.
- Company logos are resized to reduce storage usage.
- Data remains available when reopening the browser.
- Clearing browser site data will remove saved invoices.

**Note:** All information is stored locally in the browser and is not synchronized across different devices or browsers.

## 🌐 Live Demo

Coming Soon...

## 📸 Screenshots

Add screenshots of your Invoice Generator System here to showcase its dashboard and invoice interface.

## 🎯 Project Purpose

The purpose of this project is to simplify invoice creation and management while developing practical front-end web development skills using HTML, CSS, and JavaScript.

## 👩‍💻 Author

**Huda Saed Osman**

ICT Student | Programming & Web Development Enthusiast.

## 📄 License

This project is open-source and available for educational and personal use.
