import { Link } from 'react-router-dom'
import { LegalLayout } from './LegalLayout'

export function DisclaimerPage() {
  return (
    <LegalLayout
      crumb="Disclaimer"
      title="Disclaimer"
      lede="What these tools and calculators can and cannot be relied on for."
    >
      <h2>General</h2>
      <p>
        The information and tools on this website are provided for general informational purposes. While we work to keep
        them accurate and test them regularly, we make no warranty of any kind, express or implied, about completeness,
        accuracy or suitability for a particular purpose.
      </p>

      <h2>File conversions and compression</h2>
      <ul>
        <li>Conversions are lossy where the target format is lossy. Keep your original file; we cannot restore lost detail.</li>
        <li>Target file sizes are goals, not guarantees. When a target cannot be reached at a usable quality, the tool returns the closest practical result and says so.</li>
        <li>PDF compression may not reduce every file. Already-optimised and text-only PDFs often cannot shrink.</li>
        <li>You are responsible for checking that the output meets the requirements of the organisation you are submitting it to.</li>
      </ul>

      <h2>Financial and tax content</h2>
      <p>
        The Pakistan Salary Tax Calculator provides an estimate of income tax based on published salaried slabs for the
        tax year you select. It does not constitute tax advice, does not account for credits, exemptions or your full
        financial circumstances, and is not endorsed by the Federal Board of Revenue.
      </p>
      <p>
        Tax law changes with each annual Finance Act. Rates on this site carry a last-reviewed date; always confirm the
        current position with FBR, a tax practitioner or your employer’s payroll before filing or relying on a figure.
      </p>

      <h2>Electricity bill estimates</h2>
      <p>
        The electricity bill calculator applies base residential tariffs from the notified S.R.O. and the slab rules
        described on the page. It excludes meter rent, arrears, late payment surcharges, television fees and
        DISCO-specific charges, and it cannot know your actual monthly fuel adjustment. Your bill from the distribution
        company is the authoritative figure. We are not affiliated with NEPRA, any DISCO or K-Electric.
      </p>

      <h2>Zakat</h2>
      <p>
        The zakat calculator is a planning aid. It applies a 2.5% rate to the assets you enter and compares the total
        against a nisab based on the metal price you provide. It does not issue a religious ruling, and scholarly
        opinions differ on several categories — jewellery in regular use, long-term liabilities, pensions and company
        assets among them. Consult a qualified scholar for your situation.
      </p>

      <h2>Health, legal and professional matters</h2>
      <p>
        Nothing here is medical, legal or professional advice. Do not use a tool on this site as a substitute for a
        qualified professional.
      </p>

      <h2>External links</h2>
      <p>
        Links to government, regulator and reference sites are provided so you can verify figures. We do not control those
        sites and are not responsible for their content or availability.
      </p>

      <h2>Accuracy and updates</h2>
      <p>
        Guides and calculator pages show a review date. If you find an error, please report it to{' '}
        <a href="mailto:hello@pak-tel.com">hello@pak-tel.com</a> with the page and the source you are comparing against.
        Corrections are made where verified — see the <Link to="/contact/">contact page</Link>.
      </p>
    </LegalLayout>
  )
}
