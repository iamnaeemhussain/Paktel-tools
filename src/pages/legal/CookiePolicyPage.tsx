import { Link } from 'react-router-dom'
import { LegalLayout } from './LegalLayout'
import { SITE } from '../../data/site'

export function CookiePolicyPage() {
  return (
    <LegalLayout
      crumb="Cookie policy"
      title="Cookie policy"
      lede="What this site stores on your device, why, and how you can control it."
    >
      <h2>What cookies are</h2>
      <p>
        A cookie is a small text file a website asks your browser to store. A closely related technology, local storage,
        keeps data in the browser without an expiry date. Both can be used to remember choices between visits.
      </p>

      <h2>What this site currently stores</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Type</th>
            <th scope="col">Purpose</th>
            <th scope="col">Duration</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>paktel-consent</code></td>
            <td>Local storage (essential)</td>
            <td>Remembers whether you allowed optional cookies so we do not ask again.</td>
            <td>Until you clear it</td>
          </tr>
        </tbody>
      </table>
      <p>
        <strong>No analytics or advertising cookies are set at the time of writing</strong>, because those services are not
        active on this site. When they are enabled, this table will list them before or at the moment they load.
      </p>

      <h2>Optional cookies when advertising is enabled</h2>
      <p>
        If Google AdSense is activated, Google and its partners may set cookies to measure advertising performance and, if
        you consent, to personalise ads. Typical examples include cookies beginning <code>_gcl_</code> (Google Ads
        conversion measurement), <code>__gads</code> and <code>__gpi</code> (ad delivery and frequency capping), and, for
        analytics, <code>_ga</code> and <code>_ga_*</code>.
      </p>
      <p>
        These load only after you choose “Allow optional” in the consent notice, and only where consent is legally
        required. Declining keeps them off; the tools work identically either way.
      </p>

      <h2>Third-party content</h2>
      <p>
        There are no embedded videos, social widgets or third-party comment systems on this site, so third parties cannot
        set cookies through embedded content. Fonts are served from the same domain.
      </p>

      <h2>How to control cookies</h2>
      <ul>
        <li>Use the consent notice on your first visit to accept or decline optional cookies.</li>
        <li>Clear the choice and see the notice again by clearing site data for this domain in your browser.</li>
        <li>
          <a href="https://www.google.com/settings/ads" rel="noopener noreferrer nofollow" target="_blank">
            Google Ads Settings
          </a>{' '}
          and{' '}
          <a href="https://www.aboutads.info/choices/" rel="noopener noreferrer nofollow" target="_blank">
            aboutads.info
          </a>{' '}
          let you opt out of personalised advertising from many vendors.
        </li>
        <li>Every major browser lets you block or delete cookies; blocking all cookies may affect other sites.</li>
      </ul>

      <h2>Do Not Track and Global Privacy Control</h2>
      <p>
        We do not rely on the Do Not Track header, which is inconsistently implemented. If you have enabled Global Privacy
        Control in your browser and advertising is later activated, it will be treated as a request to disable the sale or
        sharing of personal information and to serve non-personalised ads only.
      </p>

      <h2>More information</h2>
      <p>
        See our <Link to="/privacy-policy/">privacy policy</Link> for the full picture, or email{' '}
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a> with questions.
      </p>
    </LegalLayout>
  )
}
