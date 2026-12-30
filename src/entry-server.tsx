import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import { ROUTE_META, ALL_PATHS } from './data/routes'
import { SITE } from './data/site'

export { ROUTE_META, ALL_PATHS, SITE }

export function render(path: string) {
  return renderToString(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}
