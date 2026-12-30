import { Link } from 'react-router-dom'
import { LegalLayout } from './LegalLayout'
import { SITE } from '../../data/site'

export function PrivacyPolicyPage() {
  return (
    <LegalLayout
      crumb="Privacy policy"
      title="Privacy policy"
      lede="What this site does with your information — and, more importantly, what it does not do with your files."
    >
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
        <p className="font-semibold">The short version</p>
        <p className="mt-1">
          Files you open in any Pak-Tel tool are processed entirely inside your browser. They are never uploaded to our
          servers, never sent to a third-party conversion service, and never stored by us. We could not access them even
          if asked.
        </p>
      </div>

      <h2>1. Who we are</h2>
      <p>
        Pak-Tel Digital Tools (“Pak-Tel”, “we”) operates the website at {SITE.url}. For any privacy question, contact{' '}
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
      </p>

      <h2>2. Information we do not collect</h2>
      <ul>
        <li>The contents of any file you process — images, PDFs or other documents.</li>
        <li>The names of those files.</li>
        <li>Any text you type into the word counter, character counter, JSON formatter, case converter or calculators.</li>
        <li>Your date of birth, salary, assets or electricity usage entered into a calculator.</li>
        <li>Audio you record with the voice recorder, audio or video you convert, and the QR code details (such as a Wi-Fi password) you generate.</li>
        <li>Any account, profile or password information, because there are no accounts.</li>
      </ul>

      <h2>3. Microphone and camera access</h2>
      <p>
        The voice recorder asks for microphone permission only when you press “Start recording”, and the audio is
        captured, held and encoded in this browser tab. No camera or microphone stream is ever sent to a server, and no
        tool on this site accesses your camera at all. Closing the tab ends the stream.
      </p>

      <h2>4. Information that is unavoidably processed</h2>
      <p>
        Like every website, our hosting provider processes technical information in order to deliver pages: your IP
        address, the page requested, the time of the request, the referring page, and your browser’s user-agent string.
        This is standard server log data, used for security and reliability, and retained only as long as the hosting
        provider’s logs are kept.
      </p>
      <p>
        Files you open never appear in these logs, because they are never transmitted. The request that fetches a page is
        separate from the file your browser reads from your own disk.
      </p>

      <h2>5. Analytics</h2>
      <p>
        <strong>Current status: no analytics service is active on this site.</strong> If we enable Google Analytics 4 in
        future, it will be configured with IP anonymisation, advertising features disabled, and only after you grant
        consent. When active it would record page views, general device and browser categories, approximate country and
        interactions such as opening a tool or starting a download.
      </p>
      <p>
        We will never send filenames, file contents, or values entered into form fields to an analytics service. Tool
        events are limited to things like “tool opened” and “processing completed”.
      </p>

      <h2>6. Advertising and Google AdSense</h2>
      <p>
        <strong>Current status: no advertising is displayed on this site at the time of writing.</strong> The site is
        prepared for Google AdSense, and this section explains what happens once advertising is enabled.
      </p>
      <p>
        When advertising is enabled, third-party vendors, including Google, may use cookies to serve ads based on your
        prior visits to this and other websites. Google’s use of advertising cookies enables it and its partners to serve
        ads based on your visits to this site and/or other sites on the internet.
      </p>
      <ul>
        <li>
          You may opt out of personalised advertising by visiting{' '}
          <a href="https://www.google.com/settings/ads" rel="noopener noreferrer nofollow" target="_blank">
            Google Ads Settings
          </a>
          , or opt out of third-party vendor cookies via{' '}
          <a href="https://www.aboutads.info/choices/" rel="noopener noreferrer nofollow" target="_blank">
            aboutads.info
          </a>
          .
        </li>
        <li>
          Google’s partner sites’ data practices are described at{' '}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer nofollow" target="_blank">
            How Google uses information from sites that use its services
          </a>
          .
        </li>
        <li>
          Where required by law, advertising cookies will load only after you consent through our consent notice, and
          non-personalised ads will be requested if you decline personalisation.
        </li>
      </ul>

      <h2>7. Cookies and local storage</h2>
      <p>
        We use browser local storage to remember your consent choice (a key named <code>paktel-consent</code>). That is
        currently the only storage this site sets. Advertising and analytics cookies, when enabled, are described in the{' '}
        <Link to="/cookie-policy/">cookie policy</Link>. You can clear this storage at any time through your browser’s
        settings.
      </p>

      <h2>8. Legal bases and your rights</h2>
      <p>
        For visitors in the European Economic Area and the United Kingdom, we rely on legitimate interests for delivering
        the site securely (server logs), and on your consent for any optional analytics or advertising cookies. For
        visitors in the United States, we do not sell personal information, and the only personal data involved is the
        technical log data described above.
      </p>
      <p>Depending on where you live, you may have the right to:</p>
      <ul>
        <li>ask what personal data is held about you, and receive a copy;</li>
        <li>request correction or deletion of that data;</li>
        <li>object to or restrict certain processing;</li>
        <li>withdraw consent at any time, without affecting processing already carried out;</li>
        <li>lodge a complaint with your local data protection authority.</li>
      </ul>
      <p>
        Because we hold essentially no personal data, most requests will result in a confirmation that we hold nothing
        about you. To make a request, email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
      </p>

      <h2>9. Children</h2>
      <p>
        This site is not directed at children under 13, and we do not knowingly collect personal information from them.
        The tools contain no chat, upload or account features.
      </p>

      <h2>10. Data retention</h2>
      <p>
        Files and text never reach us, so there is nothing to retain. Hosting and, if enabled, analytics data are retained
        only for the periods set by those providers, typically days to a few months for logs and up to 14 months for
        analytics.
      </p>

      <h2>11. International transfers</h2>
      <p>
        The site is served through a global content delivery network, which means page requests may be handled in a data
        centre near you. When advertising or analytics are enabled, those providers may process data outside your
        country under their own transfer safeguards.
      </p>

      <h2>12. Security</h2>
      <p>
        The site is served over HTTPS and applies restrictive security headers. Because file processing happens in your
        browser, there is no server-side file storage to breach. We still recommend keeping your browser up to date.
      </p>

      <h2>13. Changes to this policy</h2>
      <p>
        Material changes will be reflected in the “last updated” date and, for significant changes, noted on the homepage
        for a reasonable period. Continuing to use the site after a change means you accept the updated policy.
      </p>

      <h2>14. Contact</h2>
      <p>
        Privacy questions: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. We respond to data requests within the period
        required by applicable law.
      </p>
    </LegalLayout>
  )
}
