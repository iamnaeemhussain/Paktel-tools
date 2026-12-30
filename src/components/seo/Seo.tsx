import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { SITE } from '../../data/site'
import { getRouteMeta } from '../../data/routes'
import { TOOLS } from '../../data/tools'
import { CATEGORIES } from '../../data/site'

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

function setJsonLd(id: string, data: unknown | null) {
  const existing = document.getElementById(id)
  if (!data) {
    existing?.remove()
    return
  }
  const script = (existing as HTMLScriptElement) ?? document.createElement('script')
  script.id = id
  script.type = 'application/ld+json'
  script.textContent = JSON.stringify(data)
  if (!existing) document.head.appendChild(script)
}

function titleiseSegment(segment: string) {
  return segment
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

/**
 * Keeps <head> in sync during client-side navigation.
 * Static HTML for every route is also generated at build time (scripts/prerender.mjs),
 * so crawlers receive the same metadata without running JavaScript.
 */
export function Seo() {
  const { pathname } = useLocation()
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`
  const meta = getRouteMeta(path)
  const url = `${SITE.url}${path}`

  useEffect(() => {
    document.title = meta.title
    setMeta('name', 'description', meta.description)
    setLink('canonical', url)
    setMeta('property', 'og:title', meta.title)
    setMeta('property', 'og:description', meta.description)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:type', 'website')
    setMeta('property', 'og:site_name', SITE.name)
    setMeta('property', 'og:image', `${SITE.url}/og-image.png`)
    setMeta('property', 'og:image:width', '1200')
    setMeta('property', 'og:image:height', '630')
    setMeta('property', 'og:image:alt', `${SITE.name} — free, private browser tools`)
    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:image', `${SITE.url}/og-image.png`)
    setMeta('name', 'twitter:title', meta.title)
    setMeta('name', 'twitter:description', meta.description)
    setMeta('name', 'robots', path === '/404/' || path === '/offline/' ? 'noindex, follow' : 'index, follow')

    // The build already wrote a BreadcrumbList into this page's static HTML. Drop it
    // before injecting the client copy so the document never carries two.
    document.querySelectorAll('script[data-ld="breadcrumb"]').forEach((node) => node.remove())

    const segments = path.split('/').filter(Boolean)
    const tool = TOOLS.find((t) => t.path === path)
    setJsonLd(
      'ld-breadcrumb',
      segments.length
        ? {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE.url}/` },
              ...segments.map((seg, i) => {
                const partial = `/${segments.slice(0, i + 1).join('/')}/`
                const category = CATEGORIES.find((c) => c.href === partial || c.slug === seg)
                return {
                  '@type': 'ListItem',
                  position: i + 2,
                  name: tool && i === segments.length - 1 ? tool.name : category ? category.name : titleiseSegment(seg),
                  item: `${SITE.url}${partial}`,
                }
              }),
            ],
          }
        : null,
    )
    setJsonLd(
      'ld-app',
      tool
        ? {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: tool.name,
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'Any (web browser)',
            url,
            description: meta.description,
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            isAccessibleForFree: true,
          }
        : null,
    )
  }, [meta, path, url])

  return null
}
