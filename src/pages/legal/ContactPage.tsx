import { LegalLayout } from './LegalLayout'
import { SITE } from '../../data/site'

export function ContactPage() {
  return (
    <LegalLayout
      crumb="Contact"
      title="Contact us"
      lede="Feedback, bug reports and corrections are read by the people who build the tools."
    >
      <h2>Email</h2>
      <p>
        The best way to reach us is email: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. We aim to reply within a few
        working days. There is no phone support and no postal address for this project.
      </p>

      <h2>Reporting a bug</h2>
      <p>To fix a problem quickly, please include:</p>
      <ul>
        <li>The tool’s name and the URL you were on</li>
        <li>Your browser and version (for example “Safari 18.2 on iPhone”)</li>
        <li>What you did, what you expected, and what happened instead</li>
        <li>Any error message exactly as it appeared</li>
      </ul>
      <p>
        <strong>Please never attach the file itself.</strong> We do not need it, cannot store it securely, and every tool
        processes files locally. If the file may be the cause, describe it: format, approximate dimensions and size.
      </p>

      <h2>Corrections and content requests</h2>
      <p>
        If a guide contains an error, or a calculator uses an outdated rate, tell us the page and the source you are
        comparing against. Calculators for Pakistan show a last-reviewed date; if a new Finance Act or NEPRA notification
        has changed the figures, a link to the official notification is the fastest way to get it updated.
      </p>

      <h2>What we cannot help with</h2>
      <ul>
        <li>Recovering a file you have lost — we never receive your files, so there is nothing to recover.</li>
        <li>Tax, legal or religious advice. Our calculators are estimates; consult a qualified professional.</li>
        <li>Requests to process files on our servers. That is not how the site works, by design.</li>
      </ul>

      <h2>Advertising and partnerships</h2>
      <p>
        We do not sell links, accept paid guest posts or place sponsored tool listings. Advertising on the site, when
        present, is served through a standard ad network and is clearly a separate area from the tools.
      </p>
    </LegalLayout>
  )
}
