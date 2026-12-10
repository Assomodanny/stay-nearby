import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { usePageTitle } from '../hooks/usePageTitle'

export default function NotFound() {
  usePageTitle('Page not found')

  return (
    <section className="mx-auto max-w-2xl px-4 py-20 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
        <Compass className="h-8 w-8" aria-hidden="true" />
      </span>
      <h1 className="mt-6 text-3xl font-bold text-slate-900">This page took a wrong turn</h1>
      <p className="mt-2 text-slate-600">
        We couldn’t find the page you were looking for. Let’s get you back on the road.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white transition hover:bg-brand-700"
        >
          Go to home page
        </Link>
        <Link
          to="/nearby"
          className="rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 transition hover:border-brand-500 hover:text-brand-700"
        >
          Find hotels
        </Link>
      </div>
    </section>
  )
}