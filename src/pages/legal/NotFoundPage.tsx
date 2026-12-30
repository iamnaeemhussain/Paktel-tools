import { Link } from 'react-router-dom'
import { Search, Home } from 'lucide-react'
import { ButtonLink } from '../../components/ui/Button'
import { TOOLS } from '../../data/tools'
import { Icon } from '../../components/ui/Icon'

export function NotFoundPage() {
  return (
    <div className="shell page max-w-3xl py-20 text-center">
      <p className="eyebrow justify-center">Error 404</p>
      <h1 className="h-display mt-3 text-[2.2rem] text-ink-900 sm:text-[2.8rem]">This page does not exist</h1>
      <p className="mx-auto mt-3 max-w-xl text-slate-600">
        The link may be mistyped or the page may have moved. Here are the tools visitors most often need instead.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-2.5">
        <ButtonLink to="/" size="lg">
          <Home className="h-4 w-4" aria-hidden="true" /> Go to the homepage
        </ButtonLink>
        <ButtonLink to="/guides/" variant="outline" size="lg">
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
                className="flex items-center gap-2.5 rounded-xl border border-sand-200 bg-white px-3 py-2.5 text-sm font-medium text-ink-800 transition-colors hover:border-gold-300 hover:text-gold-700"
              >
                <Icon name={tool.icon} className="h-4 w-4 text-gold-600" aria-hidden="true" />
                {tool.name}
              </Link>
            </li>
          ))}
      </ul>
    </div>
  )
}
