import { Link } from 'react-router-dom'
import { LegalLayout } from './LegalLayout'
import { SITE } from '../../data/site'

export function TermsPage() {
  return (
    <LegalLayout
      crumb="Terms of use"
      title="Terms of use"
      lede="The rules that apply when you use Pak-Tel Digital Tools."
    >
      <h2>1. Acceptance</h2>
      <p>
        By using {SITE.url} you agree to these terms. If you do not agree, please do not use the site. The terms apply to
        every tool, guide and page on the domain.
      </p>

      <h2>2. The service</h2>
      <p>
        Pak-Tel Digital Tools provides free browser-based utilities. The tools run in your browser; we do not host,
        process or store your files. The service is provided free of charge and as-is, without any guarantee of
        availability or fitness for a particular purpose.
      </p>

      <h2>3. Acceptable use</h2>
      <p>You may use the tools for personal or commercial work. You may not:</p>
      <ul>
        <li>use the site to process content you do not have the right to use, including material that infringes copyright;</li>
        <li>attempt to disrupt, overload, scrape at volume, or reverse-engineer the service in a way that harms other users;</li>
        <li>remove or obscure attribution where content is republished;</li>
        <li>misrepresent the site or its output as an official government, tax or utility service.</li>
      </ul>

      <h2>4. Your content</h2>
      <p>
        You keep all rights to the files you process. We claim no licence over them, because they never reach us. You are
        responsible for ensuring you have permission to convert, edit or redistribute any file you use the tools on.
      </p>

      <h2>5. Output and accuracy</h2>
      <p>
        Conversion, compression and calculation results depend on the input and on your browser. Output may differ
        slightly from other software. Calculators are estimates, and the pages that contain them explain their
        assumptions and limitations. Verify important figures against the official source before relying on them.
      </p>

      <h2>6. No professional advice</h2>
      <p>
        Nothing on this site is legal, tax, financial, medical or religious advice. The Pakistan calculators in particular
        are planning aids, not assessments. See the <Link to="/disclaimer/">disclaimer</Link> for detail.
      </p>

      <h2>7. Intellectual property</h2>
      <p>
        The site’s design, text and original guides are protected by copyright. You may quote briefly with a link back.
        Republishing whole guides or pages is not permitted. Open-source libraries used by the tools remain under their
        own licences, acknowledged in the project documentation.
      </p>

      <h2>8. Third-party links and advertising</h2>
      <p>
        Some pages link to external sites, such as FBR or NEPRA, for verification. We do not control those sites and are
        not responsible for their content. Advertising, when present, is clearly separated from the tools and is not an
        endorsement.
      </p>

      <h2>9. Availability and changes</h2>
      <p>
        Tools may be added, changed or withdrawn at any time. We aim for high availability but do not guarantee
        uninterrupted service, and we are not liable for losses caused by downtime, browser incompatibility or a failed
        conversion.
      </p>

      <h2>10. Limitation of liability</h2>
      <p>
        To the fullest extent permitted by law, Pak-Tel Digital Tools is not liable for indirect or consequential loss,
        loss of data, or loss arising from reliance on a calculation, conversion or guide. Because files are processed
        locally, always keep a copy of your original before converting or compressing it.
      </p>

      <h2>11. Privacy</h2>
      <p>
        Handling of information is described in the <Link to="/privacy-policy/">privacy policy</Link> and{' '}
        <Link to="/cookie-policy/">cookie policy</Link>, which form part of these terms.
      </p>

      <h2>12. Changes to these terms</h2>
      <p>
        We may update these terms; the “last updated” date will change accordingly. Continued use after an update
        constitutes acceptance.
      </p>

      <h2>13. Contact</h2>
      <p>
        Questions about these terms: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
      </p>
    </LegalLayout>
  )
}
