import { Link } from 'react-router-dom'
import { Mail, MapPinned } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="mt-16 bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2 text-white">
            <MapPinned className="h-5 w-5 text-brand-500" aria-hidden="true" />
            <span className="text-lg font-bold">StayNearby</span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-slate-400">
            Find a place to stay, wherever your journey takes you.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white">Explore</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/" className="hover:text-white">Home</Link></li>
            <li><Link to="/nearby" className="hover:text-white">Nearby Hotels</Link></li>
            <li><Link to="/favorites" className="hover:text-white">Saved Hotels</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white">Contact</h2>
          <p className="mt-3 flex items-center gap-2 text-sm">
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>hello@staynearby.example</span>
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Demo address for this academic project.
          </p>
        </div>
      </div>

      <div className="border-t border-slate-800 px-4 py-4 text-center text-xs text-slate-500">
        <p>
          Hotel data comes from OpenStreetMap contributors and may be incomplete. Always confirm
          details with the property before traveling. StayNearby does not show room availability
          or take bookings.
        </p>
        <p className="mt-1">&copy; {new Date().getFullYear()} StayNearby. Academic project.</p>
      </div>
    </footer>
  )
}