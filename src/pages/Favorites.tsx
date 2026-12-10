import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Info, Trash2 } from 'lucide-react'
import EmptyState from '../components/EmptyState'
import HotelList from '../components/HotelList'
import { useFavorites } from '../hooks/useFavorites'

export default function Favorites() {
  const { favorites, isFavorite, toggleFavorite, clearFavorites } = useFavorites()
  const [confirmingClear, setConfirmingClear] = useState(false)

  // Distances were measured when the hotel was saved, so they may no longer apply.
  // We hide them here rather than show a number that could mislead.
  const savedHotels = useMemo(
    () => favorites.map((hotel) => ({ ...hotel, distanceKm: undefined })),
    [favorites],
  )

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Saved hotels</h1>
          <p className="mt-1 text-sm text-slate-600">
            {favorites.length === 0
              ? 'Hotels you save will appear here.'
              : `${favorites.length} saved on this device.`}
          </p>
        </div>

        {favorites.length > 0 &&
          (confirmingClear ? (
            <div className="flex items-center gap-2 text-sm" role="alert">
              <span className="text-slate-600">Remove all saved hotels?</span>
              <button
                type="button"
                onClick={() => {
                  clearFavorites()
                  setConfirmingClear(false)
                }}
                className="rounded-lg bg-red-600 px-3 py-2 font-semibold text-white hover:bg-red-700"
              >
                Yes, remove all
              </button>
              <button
                type="button"
                onClick={() => setConfirmingClear(false)}
                className="rounded-lg border border-slate-300 px-3 py-2 font-semibold text-slate-700 hover:border-slate-400"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingClear(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-red-300 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Clear all
            </button>
          ))}
      </header>

      <div className="mt-8">
        {favorites.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="No saved hotels yet"
            message="Tap the heart on any hotel to keep it here for later."
          >
            <Link
              to="/nearby"
              className="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Find hotels
            </Link>
          </EmptyState>
        ) : (
          <HotelList
            hotels={savedHotels}
            isFavorite={isFavorite}
            onToggleFavorite={toggleFavorite}
          />
        )}
      </div>

      <p className="mt-10 flex items-start gap-2 text-xs text-slate-500">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        Saved hotels are stored only in this browser. Clearing your browser data removes them.
        Details may have changed since you saved them, so confirm with the property before traveling.
      </p>
    </section>
  )
}