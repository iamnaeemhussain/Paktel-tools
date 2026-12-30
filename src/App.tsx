import { Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { HomePage } from './pages/home/HomePage'
import { CategoryPage } from './pages/category/CategoryPage'
import { ToolPage } from './pages/tools/ToolPage'
import { GuidesPage } from './pages/guides/GuidesPage'
import { GuidePage } from './pages/guides/GuidePage'
import { AboutPage } from './pages/legal/AboutPage'
import { ContactPage } from './pages/legal/ContactPage'
import { PrivacyPolicyPage } from './pages/legal/PrivacyPolicyPage'
import { TermsPage } from './pages/legal/TermsPage'
import { DisclaimerPage } from './pages/legal/DisclaimerPage'
import { CookiePolicyPage } from './pages/legal/CookiePolicyPage'
import { NotFoundPage } from './pages/legal/NotFoundPage'
import { TOOLS } from './data/tools'

function ToolRoute({ slug }: { slug: string }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto min-h-[50vh] max-w-6xl px-4 py-20 text-center text-sm text-slate-400">
          Loading tool…
        </div>
      }
    >
      <ToolPage slug={slug} />
    </Suspense>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="image-tools" element={<CategoryPage slug="image-tools" />} />
        <Route path="pdf-tools" element={<CategoryPage slug="pdf-tools" />} />
        <Route path="text-tools" element={<CategoryPage slug="text-tools" />} />
        <Route path="calculators" element={<CategoryPage slug="calculators" />} />
        <Route path="pk" element={<CategoryPage slug="pk" />} />
        <Route path="guides" element={<GuidesPage />} />
        <Route path="guides/:slug" element={<GuidePage />} />
        {TOOLS.map((tool) => (
          <Route key={tool.slug} path={tool.path.replace(/^\/|\/$/g, '')} element={<ToolRoute slug={tool.slug} />} />
        ))}
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="terms-of-use" element={<TermsPage />} />
        <Route path="disclaimer" element={<DisclaimerPage />} />
        <Route path="cookie-policy" element={<CookiePolicyPage />} />
        <Route path="404" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
