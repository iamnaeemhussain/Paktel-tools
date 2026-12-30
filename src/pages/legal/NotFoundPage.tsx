import { Link } from 'react-router-dom'
import { Search, Home } from 'lucide-react'
import { ButtonLink } from '../../components/ui/Button'
import { TOOLS } from '../../data/tools'
import { Icon } from '../../components/ui/Icon'

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Error 404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">This page does not exist</h1>
      <p className="mx-auto mt-3 max-w-xl text-slate-600">
        The link may be mistyped or the page may have moved. Here are the tools visitors most often need instead.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <ButtonLink to="/" size="lg">
          <Home className="h-4 w-4" aria-hidden="true" /> Go to the homepage
        </ButtonLink>
        <ButtonLink to="/guides/" variant="secondary" size="lg">
          <Search className="h-4 w-4" aria-hidden="true" /> Browse guides
        </ButtonLink>
      </div>
      <ul className="mt-10 grid gap-2 text-left sm:grid-cols-2">
        {TOOLS.filter((t) => t.popular)
          .slice(0, 6)
          .map((tool) => (
            <li key={tool.slug}>
              <Link
                to={tool.path}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 hover:border-blue-200 hover:text-blue-800"
              >
                <Icon name={tool.icon} className="h-4 w-4 text-blue-600" aria-hidden="true" />
                {tool.name}
              </Link>
            </li>
          ))}
      </ul>
    </div>
  )
}
