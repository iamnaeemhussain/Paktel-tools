import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import { ROUTE_META, ALL_PATHS, SITEMAP_PATHS } from './data/routes'
import { SITE, CATEGORIES } from './data/site'
import { TOOLS } from './data/tools'
import { GUIDES } from './data/guides'

export { ROUTE_META, ALL_PATHS, SITEMAP_PATHS, SITE, GUIDES, CATEGORIES, TOOLS }

export function render(path: string) {
  return renderToString(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}
