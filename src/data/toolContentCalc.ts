import type { ToolContent } from './toolContent'

export const CALC_CONTENT: Record<string, ToolContent> = {
  'age-calculator': {
    steps: [
      'Enter your date of birth using the date picker.',
      'Leave “Calculate age as of” on today, or change it for a past or future reference date.',
      'Read your exact age in years, months and days, plus total days, weeks and months lived.',
      'Use “Copy result as text” to share the result or paste it into a form.',
    ],
    intro: [
      'Age is not simply a division of days by 365.25. Months have different lengths, and birthdays on 29 February need a rule. This calculator counts calendar months the way people do: from your birth date to the reference date, borrowing days from the previous month when needed.',
      'Underneath the headline result you get total days lived, total weeks, total months and hours, plus a countdown to your next birthday.',
    ],
    sections: [
      {
        h2: 'How the calculation works',
        body: [
          'Years are counted as complete anniversaries of the birth date. Remaining months are complete calendar months after that, and the remainder is the day difference. If the day of the month is smaller than the birth day, one month is borrowed and the number of days in the previous month is added.',
          'This is the same method used by date libraries and government forms, so results match what an official form expects.',
        ],
      },
      {
        h2: 'Leap-year and edge cases',
        list: [
          'Born on 29 February: in non-leap years your birthday is treated as 28 February for counting purposes.',
          'Time zones: both dates are treated as whole days in your device’s local zone, so travelling does not change the result.',
          'A reference date earlier than the birth date is reported as an error rather than a negative age.',
        ],
      },
    ],
    faqs: [
      { q: 'Can I calculate age on a future date?', a: 'Yes — set the “as of” date to any future date, for example to work out how old you will be at an event.' },
      { q: 'Why is the total days figure different from age × 365?', a: 'Because leap years add a day roughly every four years, and months vary in length. Total days is the literal day count between the two dates.' },
      { q: 'Is the age calculation accurate for official forms?', a: 'It follows the standard calendar-month convention used by forms. If a form asks for completed years only, use the years figure.' },
      { q: 'Do you store my date of birth?', a: 'No. The calculation runs in your browser and nothing is transmitted or saved.' },
    ],
    related: ['date-duration-calculator', 'percentage-calculator', 'zakat-calculator'],
  },

  'percentage-calculator': {
    steps: [
      'Choose the question you are answering: a percentage of a number, one number as a percentage of another, or a change between two numbers.',
      'Enter your values — the result appears immediately.',
      'Read the working underneath to see exactly how the answer was produced.',
    ],
    intro: [
      'Percentage questions come in three shapes, and mixing them up is the usual source of wrong answers in shops, invoices and exam papers. This page handles each shape separately and shows the arithmetic.',
      'It also covers the case people get wrong most often: percentage change. Going from 100 to 125 is a 25% increase, but going back from 125 to 100 is a 20% decrease — the base changes.',
    ],
    sections: [
      {
        h2: 'The three calculations',
        list: [
          'X% of Y — multiply Y by X and divide by 100. 15% of 200 = 30.',
          'X is what % of Y — divide X by Y and multiply by 100. 30 of 150 = 20%.',
          'Percentage change — (new − old) ÷ |old| × 100. 100 → 125 is +25%.',
        ],
      },
      {
        h2: 'Everyday uses',
        body: [
          'Discounts (a 20% reduction on 4,500 is 900 off), sales tax (18% GST on 2,000 is 360), tips, exam marks, salary increments and growth rates all reduce to one of these three forms.',
        ],
      },
      {
        h2: 'Limitations',
        body: ['Results are rounded to two decimal places for display. Very large numbers lose precision in JavaScript beyond about 15 significant digits, which is irrelevant for everyday use.'],
      },
    ],
    faqs: [
      { q: 'What is the difference between percentage and percentage points?', a: 'Going from 10% to 13% is a rise of 3 percentage points, but a 30% increase. News reporting often confuses the two.' },
      { q: 'How do I remove tax from a total?', a: 'Divide by 1 + the rate. For 18% GST, divide the gross by 1.18 to get the net amount.' },
      { q: 'Why is a 25% increase cancelled by a 20% decrease?', a: 'Because each percentage is taken from a different base. 100 × 1.25 × 0.8 = 100.' },
    ],
    related: ['age-calculator', 'date-duration-calculator', 'salary-tax-calculator'],
  },

  'date-duration-calculator': {
    steps: [
      'Pick a start date and an end date.',
      'Tick “Include the end date” if you are counting both days, as you would for a hotel stay.',
      'Read the day count, week count, years-months-days breakdown and weekday total.',
    ],
    intro: [
      'Counting days between two dates sounds trivial until you have to explain why a 14-night booking spans 15 dates, or why a 30-day notice period does not end on the same day number next month.',
      'This calculator shows the difference both ways — with and without the end date — plus a weekday count that ignores weekends but not public holidays.',
    ],
    sections: [
      {
        h2: 'Which count do I need?',
        list: [
          'Days between dates (exclusive) — the standard mathematical difference; 1 March to 8 March is 7 days',
          'Inclusive of both ends — a stay from 1 March to 8 March covers 8 dates and 7 nights',
          'Weekdays — useful for working-day estimates and delivery windows',
        ],
      },
      {
        h2: 'Limitations',
        body: [
          'Public holidays vary by country and year and are not excluded. Both dates are treated as whole days, with no time component, so daylight-saving changes never affect the result. Swapping the dates automatically orders them correctly.',
        ],
      },
    ],
    faqs: [
      { q: 'Does this account for leap years?', a: 'Yes — the day count uses real calendar dates, so 29 February is counted when it exists.' },
      { q: 'Why is the weekday count different from my expectation?', a: 'Weekends are excluded but public holidays are not, and the count depends on whether you included the end date.' },
      { q: 'Can I calculate working days only?', a: 'The weekday count gives you Monday-to-Friday days. For a precise business-day count that excludes specific holidays, subtract those dates manually.' },
    ],
    related: ['age-calculator', 'percentage-calculator', 'salary-tax-calculator'],
  },

  'salary-tax-calculator': {
    steps: [
      'Enter your monthly gross salary, and any annual bonus or other taxable income.',
      'Select the tax year that matches the salary you are calculating — the slabs changed between TY2026 and TY2027.',
      'Read the annual tax, monthly deduction and estimated take-home pay.',
      'Open the slab table to check exactly which bracket applied.',
    ],
    intro: [
      'Salary tax in Pakistan is charged on annual taxable salary using progressive slabs. Employers deduct it monthly under section 149, roughly dividing the annual liability by twelve.',
      'Enter your monthly gross figure and this calculator annualises it, applies the published slabs for the selected tax year, and shows the effective rate so you can sanity-check your payslip.',
    ],
    sections: [
      {
        h2: 'Which tax year should I choose?',
        body: [
          'Tax Year 2026 covers income earned from 1 July 2025 to 30 June 2026 — the return usually filed by 30 September 2026. Tax Year 2027 covers 1 July 2026 to 30 June 2027, and its reduced salaried slabs apply from July 2026 with the 9% surcharge abolished for salaried individuals.',
          'If you are checking a payslip from the current month, choose the tax year that contains that month.',
        ],
      },
      {
        h2: 'What this estimate ignores',
        list: [
          'Tax credits under sections 61–65 (investment, pension fund, charitable donations)',
          'The medical allowance exemption (up to 10% of basic salary) and other exempt allowances',
          'Employer provident fund contributions and their treatment',
          'Non-salary income taxed separately, such as certain property or dividend income',
          'Any minimum tax, withholding adjustments or prior-year carry-forwards',
        ],
      },
      {
        h2: 'Verify before you file',
        body: [
          'Tax law changes every June with the Finance Act, and circulars can alter how a slab applies. The figures here are transcribed from public summaries of the Finance Act and were last reviewed on 30 December 2026. Always confirm against the current First Schedule of the Income Tax Ordinance 2001 and your employer’s tax certificate.',
        ],
      },
    ],
    faqs: [
      { q: 'Is this calculator official?', a: 'No. It is an independent estimate. FBR and your employer’s payroll are the authoritative sources.' },
      { q: 'Why is my payslip deduction different?', a: 'Payroll often spreads the annual liability over remaining months, applies credits, or uses a different projected salary for the year. Small differences are normal; large ones are worth querying with HR.' },
      { q: 'Does the 9% surcharge apply to me?', a: 'Only in Tax Year 2026, and only if taxable income exceeds Rs 10 million. It was abolished for salaried individuals from Tax Year 2027.' },
      { q: 'Is my salary data sent anywhere?', a: 'No. All calculations run in your browser; no figures are transmitted or stored.' },
    ],
    related: ['zakat-calculator', 'electricity-bill-calculator', 'percentage-calculator'],
  },

  'zakat-calculator': {
    steps: [
      'Enter the value of each zakatable asset you hold — cash, gold, silver, investments, business stock and money owed to you.',
      'Deduct debts and liabilities that are payable now.',
      'Enter the current silver or gold price per gram so the nisab threshold can be calculated.',
      'Choose the nisab basis and read the zakat due at 2.5% if your net wealth exceeds it.',
    ],
    intro: [
      'Zakat is an annual obligation of 2.5% on wealth that is held for one lunar year and exceeds the nisab threshold. The threshold is the value of 87.48 grams of gold or 612.36 grams of silver.',
      'Because metal prices move daily, no calculator can hard-code the nisab. Enter today’s per-gram price and the tool does the rest, showing your net zakatable wealth, the threshold and the amount due.',
    ],
    sections: [
      {
        h2: 'What counts as zakatable wealth',
        list: [
          'Cash in hand, current and savings accounts, and foreign currency',
          'Gold and silver in any form — jewellery, coins, bars — subject to scholarly differences on regularly worn jewellery',
          'Shares, mutual funds, prize bonds and other investments at market value',
          'Business stock, raw materials and goods held for sale',
          'Money owed to you that you expect to recover',
          'Property held for resale, and digital assets at market value',
        ],
      },
      {
        h2: 'What is generally excluded',
        body: [
          'Your primary residence, personal vehicle and everyday household items are not zakatable. Fixed assets used in a business, such as machinery, are also excluded — but the cash and stock are not.',
        ],
      },
      {
        h2: 'Nisab: gold or silver?',
        body: [
          'Silver is the lower of the two thresholds, so using it means more people qualify and more zakat is paid. Many scholars recommend the silver standard because it benefits recipients. Others use gold. Both are presented here so you can follow the guidance you trust.',
        ],
      },
      {
        h2: 'Limitations',
        body: [
          'This is a planning aid, not a fatwa. Treatment of long-term liabilities, worn jewellery, pensions, agricultural produce and company shares varies between schools of thought and requires a qualified opinion. Zakat is due on the lunar hawl, so note your own zakat date rather than relying on Ramadan alone.',
        ],
      },
    ],
    faqs: [
      { q: 'What is the zakat rate?', a: '2.5%, which is one fortieth of qualifying wealth held for a lunar year above the nisab.' },
      { q: 'Should I use gold or silver nisab?', a: 'Silver is lower and therefore more inclusive; many scholars prefer it for that reason. Follow the guidance you trust — the tool shows both thresholds.' },
      { q: 'Do I pay zakat on gold jewellery I wear?', a: 'Opinions differ between schools. Many scholars require zakat on jewellery that exceeds customary use; others exempt jewellery in regular use. Ask a qualified scholar.' },
      { q: 'Is my financial data uploaded?', a: 'No. Calculations happen locally in your browser and nothing is saved.' },
    ],
    related: ['salary-tax-calculator', 'percentage-calculator', 'electricity-bill-calculator'],
  },

  'electricity-bill-calculator': {
    steps: [
      'Enter the units (kWh) shown on your bill.',
      'Select whether your connection is protected, unprotected or lifeline.',
      'Enter your sanctioned load in kW — it is printed on the bill, usually 2–5 kW.',
      'Add the fuel and quarterly adjustment rates from your bill if you want a closer match, then read the breakdown.',
    ],
    intro: [
      'Pakistani household electricity bills are not a simple units × rate calculation. There are slab rates, a fixed charge per kW of sanctioned load, monthly fuel adjustments, quarterly adjustments and GST on top.',
      'This estimator starts from the notified base tariff, applies the correct slab logic for your consumer category, and shows every component separately so you can see where the money goes.',
    ],
    sections: [
      {
        h2: 'Protected versus unprotected',
        body: [
          'A household is “protected” if it used 200 units or less in each of the last six months. Protected consumers pay much lower rates and get the benefit of one previous slab, so 150 units cost 100 × Rs 10.54 + 50 × Rs 13.01.',
          'Everyone else is unprotected and pays the rate of the slab the month lands in, on every unit. At 250 units that is 250 × Rs 33.10 — noticeably more, which is why crossing 200 units is expensive.',
        ],
      },
      {
        h2: 'What is included and what is not',
        list: [
          'Included: energy charge, fixed charge per kW, fuel adjustment, quarterly adjustment and GST',
          'Not included: meter rent, late payment surcharge, arrears, television fee, and DISCO-specific charges',
          'Not included: taxes on commercial or agricultural connections, which follow different tariffs',
        ],
      },
      {
        h2: 'Sources and review date',
        body: [
          'Rates follow S.R.O. 279(I)/2026, notified 12 February 2026, which implements NEPRA’s residential tariff decision for all DISCOs and K-Electric. Base rates are reviewed periodically, and the fuel adjustment changes every month, so treat the result as an estimate and check your actual bill.',
          'Last reviewed: 30 December 2026.',
        ],
      },
    ],
    faqs: [
      { q: 'Why is my actual bill higher than this estimate?', a: 'Fuel adjustment, quarterly adjustment, arrears, meter rent and taxes vary month to month. Enter the FCA and QTA rates from your own bill for a closer figure.' },
      { q: 'What is sanctioned load?', a: 'The maximum load your connection is approved for, in kW. It is printed on the bill and determines the fixed charge — not your actual consumption.' },
      { q: 'Does this work for K-Electric?', a: 'Yes. The notified residential tariff applies to K-Electric and all government DISCOs, though local charges may differ.' },
      { q: 'Can I use this for a commercial connection?', a: 'No. Commercial and industrial tariffs use different rates and should be calculated from your own bill or the relevant SRO.' },
    ],
    related: ['salary-tax-calculator', 'zakat-calculator', 'percentage-calculator'],
  },
}
