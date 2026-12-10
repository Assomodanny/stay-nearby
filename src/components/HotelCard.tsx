import { Link } from 'react-router-dom'
import { BedDouble, Globe, Heart, MapPin, Navigation, Phone, Star } from 'lucide-react'
import type { Hotel } from '../types/hotel'
import { formatDistance } from '../utils/distance'
import { memo } from 'react'

interface HotelCardProps {
  hotel: Hotel
  isFavorite: boolean
  onToggleFavorite: (hotel: Hotel) => void
  isSelected?: boolean
  onSelect?: (id: string) => void
}

function HotelCard({
  hotel,
  isFavorite,
  onToggleFavorite,
  isSelected = false,
  onSelect,
}: HotelCardProps) {
  return (
    <article
      id={`hotel-${hotel.id}`}
      className={`flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl ${
        isSelected ? 'ring-2 ring-amber-500' : 'ring-1 ring-slate-200'
      }`}
    >
      {/* Image or placeholder */}
      <div className="relative h-40 bg-gradient-to-br from-brand-50 to-slate-100">
        {hotel.imageUrl ? (
          <img
            src={hotel.imageUrl}
            alt={`Photo of ${hotel.name}`}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-brand-500">
            <BedDouble className="h-12 w-12" aria-hidden="true" />
            <span className="sr-only">No photo available</span>
          </div>
        )}

        <span
          className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold text-white ${
            hotel.source === 'sample' ? 'bg-amber-500' : 'bg-emerald-600'
          }`}
        >
          {hotel.source === 'sample' ? 'Sample' : 'Live result'}
        </span>

        <button
          type="button"
          onClick={() => onToggleFavorite(hotel)}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? `Remove ${hotel.name} from saved hotels` : `Save ${hotel.name}`}
          className="absolute right-3 top-3 rounded-full bg-white/90 p-2 shadow transition hover:bg-white"
        >
          <Heart
            className={`h-5 w-5 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-slate-600'}`}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold text-slate-900">{hotel.name}</h3>

        <p className="mt-1 flex items-start gap-1 text-sm text-slate-500">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {hotel.address ?? 'Address not listed'}
        </p>

        {hotel.distanceKm !== undefined && (
          <p className="mt-2 text-sm font-semibold text-brand-700">
            {formatDistance(hotel.distanceKm)} away
          </p>
        )}

        <ul className="mt-3 space-y-1 text-sm text-slate-600">
          {hotel.phone && (
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4" aria-hidden="true" />
              <a href={`tel:${hotel.phone}`} className="hover:text-brand-700 hover:underline">
                {hotel.phone}
              </a>
            </li>
          )}
          {hotel.website && (
            <li className="flex items-center gap-2">
              <Globe className="h-4 w-4" aria-hidden="true" />
              <a
                href={hotel.website}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate hover:text-brand-700 hover:underline"
              >
                Visit website
              </a>
            </li>
          )}
          {hotel.rating !== undefined && (
            <li className="flex items-center gap-2">
              <Star className="h-4 w-4 text-amber-500" aria-hidden="true" />
              {hotel.rating.toFixed(1)} / 5
            </li>
          )}
        </ul>

        {hotel.amenities.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {hotel.amenities.map((amenity) => (
              <li
                key={amenity}
                className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700"
              >
                {amenity}
              </li>
            ))}
          </ul>
        )}

        {!hotel.phone && !hotel.website && (
          <p className="mt-3 text-xs italic text-slate-400">
            No contact details listed. Confirm with the property before traveling.
          </p>
        )}

        <div className="mt-auto space-y-2 pt-5">
          <div className="flex gap-2">
            <Link
              to={`/hotel/${hotel.id}`}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-center text-sm font-semibold text-slate-700 transition hover:border-brand-500 hover:text-brand-700"
            >
              View Details
            </Link>
            <Link
              to={`/directions/${hotel.id}`}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              <Navigation className="h-4 w-4" aria-hidden="true" />
              Directions
            </Link>
          </div>

          {onSelect && (
            <button
              type="button"
              onClick={() => onSelect(hotel.id)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-amber-50 hover:text-amber-700"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Show on map
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

export default memo(HotelCard)