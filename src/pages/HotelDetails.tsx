import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BedDouble,
  ExternalLink,
  Globe,
  Heart,
  Info,
  MapPin,
  Navigation,
  Phone,
  Star,
} from 'lucide-react'
import EmptyState from '../components/EmptyState'
import HotelMap from '../components/HotelMap'
import { useFavorites } from '../hooks/useFavorites'
import { useHotelById } from '../hooks/useHotelById'
import type { Hotel } from '../types/hotel'
import { formatDistance } from '../utils/distance'

/** Builds a link to this place on openstreetmap.org, so anyone can check or correct the data. */
function getOsmUrl(hotel: Hotel): string | undefined {
  if (hotel.source !== 'live') return undefined
  const [prefix, type, osmId] = hotel.id.split('-')
  if (prefix !== 'osm' || !type || !osmId) return undefined
  return `https://www.openstreetmap.org/${type}/${osmId}`
}

const noop = () => {}

export default function HotelDetails() {
  const { id } = useParams<{ id: string }>()
  const { favorites, isFavorite, toggleFavorite } = useFavorites()
  const hotel = useHotelById(id, favorites)

  // A stable one-item list for the map (hooks must run before any early return)
  const mapHotels = useMemo(() => (hotel ? [hotel] : []), [hotel])

  if (!hotel) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={BedDouble}
          title="Hotel not found"
          message="We couldn’t find this hotel. It may be from an older search. Run a new search to see it again."
        >
          <Link
            to="/nearby"
            className="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Find hotels
          </Link>
        </EmptyState>
      </section>
    )
  }

  const saved = isFavorite(hotel.id)
  const osmUrl = getOsmUrl(hotel)

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link
        to="/nearby"
        className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to results
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        {/* Left column: information */}
        <div>
          <div className="relative h-56 overflow-hidden rounded-2xl bg-gradient-to-br from-brand-50 to-slate-100 sm:h-72">
            {hotel.imageUrl ? (
              <img
                src={hotel.imageUrl}
                alt={`Photo of ${hotel.name}`}
               className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-brand-500">
                <BedDouble className="h-16 w-16" aria-hidden="true" />
                <span className="text-sm text-slate-500">No photo available for this hotel</span>
              </div>
            )}
            <span
              className={`absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-semibold text-white ${
                hotel.source === 'sample' ? 'bg-amber-500' : 'bg-emerald-600'
              }`}
            >
              {hotel.source === 'sample' ? 'Sample data' : 'Live result'}
            </span>
          </div>

          <h1 className="mt-6 text-3xl font-bold text-slate-900">{hotel.name}</h1>

          <p className="mt-2 flex items-start gap-2 text-slate-600">
            <MapPin className="mt-1 h-5 w-5 shrink-0" aria-hidden="true" />
            {hotel.address ?? 'Full address not listed'}
          </p>

          {hotel.distanceKm !== undefined && (
            <p className="mt-2 font-semibold text-brand-700">
              {formatDistance(hotel.distanceKm)} away
              <span className="ml-2 text-xs font-normal text-slate-500">
                (straight line, from your last search)
              </span>
            </p>
          )}

          {/* Action buttons */}
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => toggleFavorite(hotel)}
              aria-pressed={saved}
              className={`inline-flex items-center gap-2 rounded-xl border px-5 py-3 font-semibold transition ${
                saved
                  ? 'border-red-200 bg-red-50 text-red-600'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-brand-500 hover:text-brand-700'
              }`}
            >
              <Heart
                className={`h-5 w-5 ${saved ? 'fill-red-500 text-red-500' : ''}`}
                aria-hidden="true"
              />
              {saved ? 'Saved' : 'Save to Favorites'}
            </button>

            <Link
              to={`/directions/${hotel.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white shadow-md transition hover:bg-brand-700"
            >
              <Navigation className="h-5 w-5" aria-hidden="true" />
              Get Directions
            </Link>
          </div>

          {/* Contact */}
          <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-lg font-bold text-slate-900">Contact</h2>
            <ul className="mt-3 space-y-3 text-slate-700">
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-slate-400" aria-hidden="true" />
                {hotel.phone ? (
                  <a href={`tel:${hotel.phone}`} className="hover:text-brand-700 hover:underline">
                    {hotel.phone}
                  </a>
                ) : (
                  <span className="text-slate-400">Phone number not listed</span>
                )}
              </li>
              <li className="flex items-center gap-3">
                <Globe className="h-5 w-5 text-slate-400" aria-hidden="true" />
                {hotel.website ? (
                  <a
                    href={hotel.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all hover:text-brand-700 hover:underline"
                  >
                    {hotel.website}
                  </a>
                ) : (
                  <span className="text-slate-400">Website not listed</span>
                )}
              </li>
              <li className="flex items-center gap-3">
                <Star className="h-5 w-5 text-slate-400" aria-hidden="true" />
                {hotel.rating !== undefined ? (
                  <span>{hotel.rating.toFixed(1)} / 5</span>
                ) : (
                  <span className="text-slate-400">No reliable rating available</span>
                )}
              </li>
            </ul>
          </div>

          {/* Amenities */}
          <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-lg font-bold text-slate-900">Amenities</h2>
            {hotel.amenities.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {hotel.amenities.map((amenity) => (
                  <li
                    key={amenity}
                    className="rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700"
                  >
                    {amenity}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-slate-500">
                No amenities are listed for this hotel. Ask the property directly.
              </p>
            )}
          </div>
        </div>

        {/* Right column: map */}
        <div>
          <div className="h-80 lg:sticky lg:top-24 lg:h-[28rem]">
            <HotelMap
              hotels={mapHotels}
              userLocation={null}
              originLabel=""
              selectedId={null}
              onSelect={noop}
            />
          </div>
          {osmUrl && (
            <a
              href={osmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              View or correct this listing on OpenStreetMap
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      {/* Disclaimer */}
      <div
        role="note"
        className="mt-10 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900"
      >
        <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p>
          <strong>Please confirm before you travel.</strong> Hotel details come from
          OpenStreetMap contributors and may be incomplete or out of date. StayNearby does not
          show room availability or prices. Call or contact the property to confirm that it is open
          and has rooms.
        </p>
      </div>
    </section>
  )
}