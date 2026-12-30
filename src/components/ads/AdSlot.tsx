import { SITE } from '../../data/site'

/**
 * Advertising placeholder.
 *
 * Real ad units are rendered only when the site owner configures a genuine
 * AdSense publisher ID in src/data/site.ts AND the visitor has granted consent.
 * Until then this component renders nothing at all in production, so no empty
 * or misleading ad boxes appear on unfinished pages.
 */
export function AdSlot({ slotId, label = 'Advertisement' }: { slotId: string; label?: string }) {
  const publisherId = SITE.adsensePublisherId
  const consentGranted =
    typeof window !== 'undefined' && window.localStorage.getItem('paktel-consent') === 'granted'

  if (!publisherId || !consentGranted) return null

  return (
    <aside aria-label={label} className="my-8">
      <ins
        className="adsbygoogle block"
        style={{ display: 'block' }}
        data-ad-client={publisherId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  )
}
