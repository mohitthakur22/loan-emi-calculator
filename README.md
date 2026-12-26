# Loan EMI Calculator

A responsive loan EMI calculator built with React, Vite and CSS. It estimates monthly EMI, total interest and total repayment based on the loan amount, annual interest rate and tenure.

## Features

- Calculates monthly EMI using the standard reducing-balance EMI formula.
- Updates the estimate as loan details change.
- Supports loan tenure in years or months.
- Handles a 0% interest rate.
- Validates empty, non-positive and out-of-range inputs.
- Shows principal and interest proportions visually.
- Responsive layout for desktop and mobile.
- Reset control to clear the calculator.

## Tech stack

- React 18
- Vite
- JavaScript
- CSS
- Lucide React icons

## Run locally

Make sure Node.js (18 or later) is installed.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Create a production build

```bash
npm run build
npm run preview
```

## EMI calculation

Let:

- `P` = principal loan amount
- `r` = monthly interest rate (`annualRate / 12 / 100`)
- `n` = total number of monthly payments

For a non-zero interest rate:

```text
EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)
```

For a 0% interest rate:

```text
EMI = P / n
```

Total interest is calculated as `(EMI × n) - P`.

## Assumptions

- Interest rate is entered as an annual percentage.
- Tenure is converted into months before calculation.
- The result is an estimate and does not include lender-specific fees, insurance or other charges.
