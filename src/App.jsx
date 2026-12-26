import React, { useMemo, useState } from 'react';
import { Calculator, IndianRupee, Percent, CalendarDays, RotateCcw, Info } from 'lucide-react';

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

function formatMoney(value) {
  return currency.format(Number.isFinite(value) ? value : 0);
}

function calculateEmi(principal, annualRate, months) {
  const monthlyRate = annualRate / 12 / 100;

  // When interest is 0%, the principal is divided equally across all months.
  if (monthlyRate === 0) return principal / months;

  const factor = Math.pow(1 + monthlyRate, months);
  return (principal * monthlyRate * factor) / (factor - 1);
}

function App() {
  const [amount, setAmount] = useState('500000');
  const [rate, setRate] = useState('10');
  const [tenure, setTenure] = useState('5');
  const [tenureUnit, setTenureUnit] = useState('years');
  const [submitted, setSubmitted] = useState(true);

  const principal = Number(amount);
  const annualRate = Number(rate);
  const tenureValue = Number(tenure);
  const months = tenureUnit === 'years' ? tenureValue * 12 : tenureValue;

  const errors = {
    amount: amount.trim() === '' || !Number.isFinite(principal) || principal <= 0
      ? 'Enter a loan amount greater than 0.'
      : principal > 1000000000 ? 'Loan amount cannot exceed ₹100 crore.' : '',
    rate: rate.trim() === '' || !Number.isFinite(annualRate) || annualRate < 0
      ? 'Enter an interest rate of 0% or more.'
      : annualRate > 100 ? 'Interest rate cannot exceed 100%.' : '',
    tenure: tenure.trim() === '' || !Number.isFinite(tenureValue) || tenureValue <= 0
      ? 'Enter a tenure greater than 0.'
      : !Number.isInteger(months) ? 'Tenure must result in a whole number of monthly payments.'
      : months > 600 ? 'Tenure cannot exceed 50 years.' : '',
  };

  const hasErrors = Object.values(errors).some(Boolean);

  const result = useMemo(() => {
    if (hasErrors || !submitted) return null;
    const emi = calculateEmi(principal, annualRate, months);
    const totalPayment = emi * months;
    return {
      emi,
      totalPayment,
      totalInterest: totalPayment - principal,
      principalShare: (principal / totalPayment) * 100,
      interestShare: ((totalPayment - principal) / totalPayment) * 100,
    };
  }, [principal, annualRate, months, hasErrors, submitted]);

  function handleCalculate(event) {
    event.preventDefault();
    setSubmitted(true);
  }

  function handleReset() {
    setAmount('');
    setRate('');
    setTenure('');
    setTenureUnit('years');
    setSubmitted(false);
  }

  function updateValue(setter, value) {
    setter(value);
    setSubmitted(true);
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="EMI calculator home">
          <span className="brand-mark"><Calculator size={20} strokeWidth={2.3} /></span>
          <span>Clear<span className="brand-accent">EMI</span></span>
        </a>
        <span className="topbar-note">Simple loan planning</span>
      </header>

      <section className="intro">
        <div className="eyebrow"><span className="eyebrow-dot" /> PERSONAL FINANCE TOOL</div>
        <h1>Plan your loan.<br /><span>Know your EMI.</span></h1>
        <p>Get a clear estimate of your monthly payment, total interest and overall loan cost.</p>
      </section>

      <section className="calculator-layout" aria-label="Loan EMI calculator">
        <form className="input-card" onSubmit={handleCalculate} noValidate>
          <div className="card-heading">
            <div>
              <h2>Loan details</h2>
              <p>Enter the details of your loan below.</p>
            </div>
            <span className="heading-icon"><Calculator size={19} /></span>
          </div>

          <div className="field-group">
            <label htmlFor="amount">Loan amount</label>
            <div className={`input-wrap ${errors.amount && submitted ? 'has-error' : ''}`}>
              <span className="input-prefix"><IndianRupee size={17} /></span>
              <input id="amount" type="number" min="1" max="1000000000" step="1000"
                placeholder="e.g. 500000" value={amount}
                onChange={(event) => updateValue(setAmount, event.target.value)} />
            </div>
            {errors.amount && submitted && <span className="error-text">{errors.amount}</span>}
            <div className="range-labels"><span>₹1</span><span>₹1,00,00,00,000</span></div>
          </div>

          <div className="field-group">
            <label htmlFor="rate">Interest rate <span className="label-hint">per annum</span></label>
            <div className={`input-wrap ${errors.rate && submitted ? 'has-error' : ''}`}>
              <input id="rate" type="number" min="0" max="100" step="0.1"
                placeholder="e.g. 10" value={rate}
                onChange={(event) => updateValue(setRate, event.target.value)} />
              <span className="input-suffix"><Percent size={17} /></span>
            </div>
            {errors.rate && submitted && <span className="error-text">{errors.rate}</span>}
          </div>

          <div className="field-group">
            <label htmlFor="tenure">Loan tenure</label>
            <div className={`input-wrap tenure-wrap ${errors.tenure && submitted ? 'has-error' : ''}`}>
              <span className="input-prefix"><CalendarDays size={17} /></span>
              <input id="tenure" type="number" min="1" max={tenureUnit === 'years' ? 50 : 600}
                step="1" placeholder="e.g. 5" value={tenure}
                onChange={(event) => updateValue(setTenure, event.target.value)} />
              <select aria-label="Tenure unit" value={tenureUnit}
                onChange={(event) => updateValue(setTenureUnit, event.target.value)}>
                <option value="years">Years</option>
                <option value="months">Months</option>
              </select>
            </div>
            {errors.tenure && submitted && <span className="error-text">{errors.tenure}</span>}
            <span className="field-helper">Maximum tenure: 50 years (600 months)</span>
          </div>

          <div className="form-actions">
            <button className="calculate-button" type="submit">Calculate EMI <span>→</span></button>
            <button className="reset-button" type="button" onClick={handleReset} aria-label="Reset calculator">
              <RotateCcw size={16} /> Reset
            </button>
          </div>
        </form>

        <section className="result-card" aria-live="polite">
          <div className="result-top">
            <div>
              <span className="result-kicker">YOUR MONTHLY PAYMENT</span>
              <h2>{result ? formatMoney(result.emi) : '—'}</h2>
              <p>Estimated monthly EMI</p>
            </div>
            <div className="result-icon"><IndianRupee size={23} /></div>
          </div>

          <div className="result-divider" />

          <div className="breakdown-heading">
            <h3>Payment breakdown</h3>
            <span>{result ? `${months.toLocaleString('en-IN')} months` : 'Your loan summary'}</span>
          </div>

          <div className="breakdown-list">
            <div className="breakdown-row">
              <span><i className="legend-dot principal-dot" /> Loan amount</span>
              <strong>{result ? formatMoney(principal) : '—'}</strong>
            </div>
            <div className="breakdown-row">
              <span><i className="legend-dot interest-dot" /> Total interest</span>
              <strong>{result ? formatMoney(result.totalInterest) : '—'}</strong>
            </div>
            <div className="breakdown-row total-row">
              <span>Total repayment</span>
              <strong>{result ? formatMoney(result.totalPayment) : '—'}</strong>
            </div>
          </div>

          {result && (
            <div className="visual-breakdown" aria-label="Principal and interest proportions">
              <div className="bar-track">
                <span className="principal-bar" style={{ width: `${result.principalShare}%` }} />
                <span className="interest-bar" style={{ width: `${result.interestShare}%` }} />
              </div>
              <div className="bar-labels">
                <span>Principal <strong>{result.principalShare.toFixed(1)}%</strong></span>
                <span>Interest <strong>{result.interestShare.toFixed(1)}%</strong></span>
              </div>
            </div>
          )}

          {!result && (
            <div className="empty-result">
              <div className="empty-icon"><Info size={18} /></div>
              <p>Enter valid loan details and select <strong>Calculate EMI</strong> to see your estimate.</p>
            </div>
          )}
          <p className="disclaimer">This calculator provides an estimate for planning purposes. Your lender may use different terms, fees or rounding methods.</p>
        </section>
      </section>

      <footer className="footer">
        <span>© {new Date().getFullYear()} ClearEMI</span>
        <span>Estimate smart. Plan better.</span>
      </footer>
    </main>
  );
}

export default App;