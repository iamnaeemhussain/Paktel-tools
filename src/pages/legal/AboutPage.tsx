import { Link } from 'react-router-dom'
import { LegalLayout } from './LegalLayout'
import { SITE } from '../../data/site'
import { TOOLS } from '../../data/tools'

export function AboutPage() {
  return (
    <LegalLayout
      crumb="About us"
      title="About Pak-Tel Digital Tools"
      lede="An independent collection of free, privacy-first utilities for the small digital jobs that come up every day."
    >
      <h2>What this site is</h2>
      <p>
        Pak-Tel Digital Tools is a free online toolbox. It offers image and PDF converters, audio and video tools, text
        and developer utilities, colour and QR generators, archive tools and everyday calculators — {TOOLS.length}{' '}
        working tools, each on its own page, each free to use without an account.
      </p>
      <p>
        The site is deliberately narrow in scope: digital utilities, nothing else. There are no telecom packages, SIM
        products, coverage maps or sales enquiries here — only tools you can finish a task with.
      </p>

      <h2>Who it is for</h2>
      <p>
        People who need a file converted before a deadline: a job applicant whose photo must be under 50 KB, a student
        merging scanned pages into one PDF, someone in Pakistan checking what their salary tax should be this month, or
        anyone who simply wants a QR code for the guest Wi-Fi. It is used in the United States, the United Kingdom,
        Canada, Pakistan, India and well beyond, because file formats and upload limits do not respect borders.
      </p>

      <h2>How the tools work</h2>
      <p>
        Everything runs in your browser. When you select a file, your browser reads it from disk into memory. The tool
        processes it with the Canvas API, WebAssembly modules or JavaScript libraries such as pdf-lib and PDF.js, then
        hands the result back to you as a download.
      </p>
      <p>
        There is no upload endpoint. Your images, PDFs and text are never sent to us, and we could not retrieve them if we
        wanted to. Guides on this site explain{' '}
        <Link to="/guides/browser-based-conversion-privacy/">how to verify that yourself</Link> in about a minute using
        your browser’s developer tools.
      </p>

      <h2>How the site is funded</h2>
      <p>
        The tools are funded by advertising. Display advertising requires a certain amount of traffic and review, and no
        ad network is active on this site at the time of writing — the advertising spaces are prepared but empty. When
        advertising is enabled, it will be subject to the consent choices described in our{' '}
        <Link to="/privacy-policy/">privacy policy</Link> and{' '}
        <Link to="/cookie-policy/">cookie policy</Link>, and it will never be placed in a way that interferes with a tool
        or disguises itself as a download button.
      </p>

      <h2>Editorial standards</h2>
      <ul>
        <li>Tool pages describe what the tool actually does, including its limitations.</li>
        <li>Calculators show their method, their source and the date they were last reviewed.</li>
        <li>We do not publish invented statistics, reviews, testimonials or author credentials.</li>
        <li>Where a result is an estimate, the page says so plainly.</li>
        <li>Content is reviewed and corrected when errors are reported.</li>
      </ul>

      <h2>Contact</h2>
      <p>
        Questions, bug reports and corrections are welcome at{' '}
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. If a tool produces a wrong result, please include the browser
        you used and, for calculators, the inputs — never send us the document itself.
      </p>
      <p>See the <Link to="/contact/">contact page</Link> for details on what to include.</p>
    </LegalLayout>
  )
}
