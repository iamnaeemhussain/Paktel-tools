export type CalcField = {
  key: string
  label: string
  suffix?: string
  value: number
  min?: number
  max?: number
  step?: number
}

export type CalcResult = {
  headline: { label: string; value: string }
  rows: { label: string; value: string }[]
  note?: string
}

export type CalcSpec = {
  fields: CalcField[]
  compute: (v: Record<string, number>) => CalcResult
}

const money = (n: number) =>
  Number.isFinite(n)
    ? n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '—'

const pct = (n: number) => `${(Number.isFinite(n) ? n : 0).toFixed(2)}%`

export const CALC_SPECS: Record<string, CalcSpec> = {
  loan: {
    fields: [
      { key: 'amount', label: 'Loan amount', value: 500000, min: 0, step: 1000 },
      { key: 'rate', label: 'Annual interest rate', suffix: '%', value: 12, min: 0, max: 100, step: 0.1 },
      { key: 'years', label: 'Term', suffix: 'years', value: 3, min: 0.25, max: 40, step: 0.25 },
    ],
    compute: (v) => {
      const months = Math.round(v.years * 12)
      const r = v.rate / 100 / 12
      const monthly = r === 0 ? v.amount / months : (v.amount * r) / (1 - Math.pow(1 + r, -months))
      const total = monthly * months
      return {
        headline: { label: 'Monthly payment', value: money(monthly) },
        rows: [
          { label: 'Total repayment', value: money(total) },
          { label: 'Total interest', value: money(total - v.amount) },
          { label: 'Number of payments', value: String(months) },
          { label: 'Principal', value: money(v.amount) },
        ],
        note: 'Assumes a fixed interest rate and equal monthly instalments (the standard amortisation formula). Bank fees, insurance and early-settlement charges are not included.',
      }
    },
  },
  mortgage: {
    fields: [
      { key: 'price', label: 'Property price', value: 15000000, min: 0, step: 100_000 },
      { key: 'down', label: 'Down payment', suffix: '%', value: 20, min: 0, max: 100, step: 1 },
      { key: 'rate', label: 'Annual interest rate', suffix: '%', value: 13, min: 0, max: 100, step: 0.1 },
      { key: 'years', label: 'Term', suffix: 'years', value: 20, min: 1, max: 40, step: 1 },
    ],
    compute: (v) => {
      const downAmount = (v.price * v.down) / 100
      const principal = v.price - downAmount
      const months = Math.round(v.years * 12)
      const r = v.rate / 100 / 12
      const monthly = principal <= 0 ? 0 : r === 0 ? principal / months : (principal * r) / (1 - Math.pow(1 + r, -months))
      return {
        headline: { label: 'Monthly payment', value: money(monthly) },
        rows: [
          { label: 'Loan principal', value: money(principal) },
          { label: 'Down payment', value: money(downAmount) },
          { label: 'Total interest', value: money(monthly * months - principal) },
          { label: 'Total of payments', value: money(monthly * months) },
        ],
        note: 'Excludes property tax, insurance, maintenance, valuation fees and bank processing charges. Many lenders also cap the loan-to-value ratio below 80%.',
      }
    },
  },
  'car-loan': {
    fields: [
      { key: 'price', label: 'Car price', value: 4000000, min: 0, step: 50_000 },
      { key: 'down', label: 'Down payment', value: 800000, min: 0, step: 10_000 },
      { key: 'tradein', label: 'Trade-in value', value: 0, min: 0, step: 10_000 },
      { key: 'rate', label: 'Annual interest rate', suffix: '%', value: 14, min: 0, max: 100, step: 0.1 },
      { key: 'years', label: 'Term', suffix: 'years', value: 5, min: 0.5, max: 10, step: 0.5 },
    ],
    compute: (v) => {
      const principal = Math.max(0, v.price - v.down - v.tradein)
      const months = Math.round(v.years * 12)
      const r = v.rate / 100 / 12
      const monthly = principal === 0 ? 0 : r === 0 ? principal / months : (principal * r) / (1 - Math.pow(1 + r, -months))
      return {
        headline: { label: 'Monthly instalment', value: money(monthly) },
        rows: [
          { label: 'Amount financed', value: money(principal) },
          { label: 'Total interest', value: money(monthly * months - principal) },
          { label: 'Total cost of car', value: money(v.down + v.tradein + monthly * months) },
          { label: 'Number of payments', value: String(months) },
        ],
        note: 'Car financing usually adds insurance, tracking and documentation charges that are not part of this estimate.',
      }
    },
  },
  'compound-interest': {
    fields: [
      { key: 'principal', label: 'Initial amount', value: 100000, min: 0, step: 1000 },
      { key: 'rate', label: 'Annual interest rate', suffix: '%', value: 10, min: 0, max: 100, step: 0.1 },
      { key: 'years', label: 'Time', suffix: 'years', value: 10, min: 0, max: 60, step: 0.5 },
      { key: 'n', label: 'Compounds per year', value: 12, min: 1, max: 365, step: 1 },
      { key: 'monthly', label: 'Extra monthly deposit', value: 0, min: 0, step: 500 },
    ],
    compute: (v) => {
      const r = v.rate / 100
      const base = v.principal * Math.pow(1 + r / v.n, v.n * v.years)
      const monthlyRate = r / 12
      const months = Math.round(v.years * 12)
      const contributions = v.monthly * months
      const depositValue = monthlyRate === 0 ? contributions : v.monthly * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate)
      const total = base + depositValue
      return {
        headline: { label: 'Future value', value: money(total) },
        rows: [
          { label: 'Interest earned', value: money(total - v.principal - contributions) },
          { label: 'Total deposited', value: money(v.principal + contributions) },
          { label: 'Value of initial amount', value: money(base) },
          { label: 'Effective annual rate', value: pct((Math.pow(1 + r / v.n, v.n) - 1) * 100) },
        ],
        note: 'Monthly deposits are assumed to be made at the end of each month. Real returns vary and are not guaranteed.',
      }
    },
  },
  'simple-interest': {
    fields: [
      { key: 'principal', label: 'Principal', value: 100000, min: 0, step: 1000 },
      { key: 'rate', label: 'Annual rate', suffix: '%', value: 8, min: 0, max: 100, step: 0.1 },
      { key: 'years', label: 'Time', suffix: 'years', value: 2, min: 0, max: 100, step: 0.1 },
    ],
    compute: (v) => {
      const interest = (v.principal * v.rate * v.years) / 100
      return {
        headline: { label: 'Interest', value: money(interest) },
        rows: [
          { label: 'Total amount', value: money(v.principal + interest) },
          { label: 'Interest per year', value: money(v.years ? interest / v.years : 0) },
          { label: 'Interest per month', value: money(v.years ? interest / (v.years * 12) : 0) },
          { label: 'Principal', value: money(v.principal) },
        ],
        note: 'Simple interest is calculated on the original principal only. Most bank deposits use compound interest instead.',
      }
    },
  },
  'savings': {
    fields: [
      { key: 'monthly', label: 'Monthly saving', value: 20000, min: 0, step: 1000 },
      { key: 'rate', label: 'Annual return', suffix: '%', value: 8, min: 0, max: 100, step: 0.1 },
      { key: 'years', label: 'Time', suffix: 'years', value: 10, min: 0, max: 60, step: 1 },
    ],
    compute: (v) => {
      const months = Math.round(v.years * 12)
      const r = v.rate / 100 / 12
      const future = r === 0 ? v.monthly * months : v.monthly * ((Math.pow(1 + r, months) - 1) / r)
      return {
        headline: { label: 'Value after ' + v.years + ' years', value: money(future) },
        rows: [
          { label: 'Total contributed', value: money(v.monthly * months) },
          { label: 'Growth', value: money(future - v.monthly * months) },
          { label: 'Monthly deposits', value: money(v.monthly) },
          { label: 'Months', value: String(months) },
        ],
        note: 'Assumes a constant return and deposits at the end of each month. Investment returns are not guaranteed and inflation is not deducted.',
      }
    },
  },
  discount: {
    fields: [
      { key: 'price', label: 'Original price', value: 5000, min: 0, step: 100 },
      { key: 'discount', label: 'Discount', suffix: '%', value: 25, min: 0, max: 100, step: 1 },
    ],
    compute: (v) => {
      const saved = (v.price * v.discount) / 100
      return {
        headline: { label: 'Price after discount', value: money(v.price - saved) },
        rows: [
          { label: 'You save', value: money(saved) },
          { label: 'Discount', value: pct(v.discount) },
          { label: 'Original price', value: money(v.price) },
        ],
        note: 'If a second discount applies, run the result through this calculator again — two 10% discounts equal 19%, not 20%.',
      }
    },
  },
  gst: {
    fields: [
      { key: 'amount', label: 'Amount before tax', value: 10000, min: 0, step: 100 },
      { key: 'rate', label: 'Tax rate', suffix: '%', value: 18, min: 0, max: 100, step: 0.5 },
    ],
    compute: (v) => {
      const tax = (v.amount * v.rate) / 100
      return {
        headline: { label: 'Total including tax', value: money(v.amount + tax) },
        rows: [
          { label: 'Tax amount', value: money(tax) },
          { label: 'Net amount', value: money(v.amount) },
          { label: 'Rate used', value: pct(v.rate) },
        ],
        note: 'You choose the rate — 18% is pre-filled only because it is a common sales-tax rate; confirm the correct rate for your invoice, province and item with the relevant tax authority.',
      }
    },
  },
  'reverse-gst': {
    fields: [
      { key: 'total', label: 'Total including tax', value: 11800, min: 0, step: 100 },
      { key: 'rate', label: 'Tax rate', suffix: '%', value: 18, min: 0, max: 100, step: 0.5 },
    ],
    compute: (v) => {
      const net = v.total / (1 + v.rate / 100)
      return {
        headline: { label: 'Amount before tax', value: money(net) },
        rows: [
          { label: 'Tax included', value: money(v.total - net) },
          { label: 'Gross total', value: money(v.total) },
          { label: 'Rate used', value: pct(v.rate) },
        ],
        note: 'Use this when a receipt shows only the final price and you need to split out the tax component.',
      }
    },
  },
  tip: {
    fields: [
      { key: 'bill', label: 'Bill amount', value: 3000, min: 0, step: 50 },
      { key: 'tip', label: 'Tip', suffix: '%', value: 10, min: 0, max: 100, step: 1 },
      { key: 'people', label: 'Split between', suffix: 'people', value: 4, min: 1, max: 100, step: 1 },
    ],
    compute: (v) => {
      const tipAmount = (v.bill * v.tip) / 100
      const total = v.bill + tipAmount
      return {
        headline: { label: 'Each person pays', value: money(total / Math.max(1, v.people)) },
        rows: [
          { label: 'Tip amount', value: money(tipAmount) },
          { label: 'Total bill', value: money(total) },
          { label: 'People', value: String(Math.round(v.people)) },
        ],
        note: 'Tipping customs vary by country and venue. This is arithmetic only — decide the percentage yourself.',
      }
    },
  },
  bmi: {
    fields: [
      { key: 'weight', label: 'Weight', suffix: 'kg', value: 70, min: 1, max: 400, step: 0.5 },
      { key: 'height', label: 'Height', suffix: 'cm', value: 170, min: 50, max: 260, step: 0.5 },
    ],
    compute: (v) => {
      const m = v.height / 100
      const bmi = m > 0 ? v.weight / (m * m) : 0
      const category = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal range' : bmi < 30 ? 'Overweight' : 'Obese'
      const healthyMin = 18.5 * m * m
      const healthyMax = 24.9 * m * m
      return {
        headline: { label: 'BMI', value: bmi.toFixed(1) },
        rows: [
          { label: 'WHO category', value: category },
          { label: 'Healthy weight range', value: `${healthyMin.toFixed(1)} – ${healthyMax.toFixed(1)} kg` },
          { label: 'Weight', value: `${v.weight} kg` },
          { label: 'Height', value: `${v.height} cm` },
        ],
        note: 'BMI is a screening measure, not a diagnosis. It does not distinguish muscle from fat, and thresholds differ for children and some ethnic groups. Talk to a qualified health professional about your own situation.',
      }
    },
  },
  'fuel-cost': {
    fields: [
      { key: 'distance', label: 'Distance', suffix: 'km', value: 500, min: 0, step: 10 },
      { key: 'mileage', label: 'Fuel average', suffix: 'km/litre', value: 14, min: 0.1, max: 100, step: 0.1 },
      { key: 'price', label: 'Fuel price per litre', value: 260, min: 0, step: 1 },
    ],
    compute: (v) => {
      const litres = v.mileage > 0 ? v.distance / v.mileage : 0
      return {
        headline: { label: 'Fuel cost', value: money(litres * v.price) },
        rows: [
          { label: 'Fuel needed', value: `${litres.toFixed(2)} litres` },
          { label: 'Cost per km', value: money(v.distance ? (litres * v.price) / v.distance : 0) },
          { label: 'Round trip cost', value: money(litres * v.price * 2) },
        ],
        note: 'Enter the fuel price you actually pay. Prices change frequently and this tool does not fetch live rates.',
      }
    },
  },
  'hourly-to-salary': {
    fields: [
      { key: 'hourly', label: 'Hourly rate', value: 1500, min: 0, step: 50 },
      { key: 'hours', label: 'Hours per week', value: 40, min: 0, max: 168, step: 1 },
      { key: 'weeks', label: 'Paid weeks per year', value: 52, min: 0, max: 52, step: 1 },
    ],
    compute: (v) => {
      const weekly = v.hourly * v.hours
      const annual = weekly * v.weeks
      return {
        headline: { label: 'Annual income', value: money(annual) },
        rows: [
          { label: 'Monthly (average)', value: money(annual / 12) },
          { label: 'Weekly', value: money(weekly) },
          { label: 'Daily (8 hours)', value: money(v.hourly * 8) },
          { label: 'Total hours per year', value: String(Math.round(v.hours * v.weeks)) },
        ],
        note: 'Gross income only — tax, deductions, unpaid leave and overtime are not included.',
      }
    },
  },
  'percentage-increase': {
    fields: [
      { key: 'from', label: 'Original value', value: 200, step: 1 },
      { key: 'to', label: 'New value', value: 250, step: 1 },
    ],
    compute: (v) => {
      const change = v.from === 0 ? 0 : ((v.to - v.from) / Math.abs(v.from)) * 100
      return {
        headline: { label: 'Percentage change', value: pct(change) },
        rows: [
          { label: 'Difference', value: money(v.to - v.from) },
          { label: 'Direction', value: change >= 0 ? 'Increase' : 'Decrease' },
          { label: 'Multiplier', value: v.from ? `${(v.to / v.from).toFixed(4)}×` : '—' },
        ],
      }
    },
  },
  'percentage-difference': {
    fields: [
      { key: 'a', label: 'First value', value: 80, step: 1 },
      { key: 'b', label: 'Second value', value: 100, step: 1 },
    ],
    compute: (v) => {
      const mean = Math.abs((v.a + v.b) / 2)
      const diff = mean === 0 ? 0 : (Math.abs(v.a - v.b) / mean) * 100
      return {
        headline: { label: 'Percentage difference', value: pct(diff) },
        rows: [
          { label: 'Absolute difference', value: money(Math.abs(v.a - v.b)) },
          { label: 'Average of both values', value: money(mean) },
        ],
        note: 'Percentage difference compares two values without treating either as the starting point. Percentage change (increase or decrease) does treat one as the original.',
      }
    },
  },
  'percent-of': {
    fields: [
      { key: 'percent', label: 'Percentage', suffix: '%', value: 15, step: 1 },
      { key: 'value', label: 'Of value', value: 2000, step: 1 },
    ],
    compute: (v) => {
      const result = (v.percent / 100) * v.value
      return {
        headline: { label: `${v.percent}% of ${v.value}`, value: money(result) },
        rows: [
          { label: 'Remainder', value: money(v.value - result) },
          { label: 'Double the percentage', value: money(result * 2) },
        ],
      }
    },
  },
  markup: {
    fields: [
      { key: 'cost', label: 'Cost price', value: 1000, min: 0, step: 50 },
      { key: 'markup', label: 'Markup', suffix: '%', value: 30, step: 1 },
    ],
    compute: (v) => {
      const price = v.cost * (1 + v.markup / 100)
      const profit = price - v.cost
      return {
        headline: { label: 'Selling price', value: money(price) },
        rows: [
          { label: 'Profit per unit', value: money(profit) },
          { label: 'Profit margin', value: price ? pct((profit / price) * 100) : '—' },
          { label: 'Markup amount', value: money(v.cost * (v.markup / 100)) },
        ],
        note: 'Markup is calculated on cost; margin is calculated on selling price. A 30% markup equals a 23.08% margin.',
      }
    },
  },
  'profit-margin': {
    fields: [
      { key: 'revenue', label: 'Revenue', value: 500000, min: 0, step: 1000 },
      { key: 'cost', label: 'Total cost', value: 350000, min: 0, step: 1000 },
    ],
    compute: (v) => {
      const profit = v.revenue - v.cost
      return {
        headline: { label: 'Profit margin', value: v.revenue ? pct((profit / v.revenue) * 100) : '—' },
        rows: [
          { label: 'Gross profit', value: money(profit) },
          { label: 'Cost ratio', value: v.revenue ? pct((v.cost / v.revenue) * 100) : '—' },
          { label: 'Markup on cost', value: v.cost ? pct((profit / v.cost) * 100) : '—' },
        ],
      }
    },
  },
}
