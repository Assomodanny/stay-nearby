import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Phone, Search, SlidersHorizontal, X } from 'lucide-react'
import type { HotelFilters, SortOption } from '../utils/filterHotels'
import { countActiveFilters } from '../utils/filterHotels'

interface FilterPanelProps {
  filters: HotelFilters
  onChange: (filters: HotelFilters) => void
  onClear: () => void
  availableAmenities: string[]
  ratingsAvailable: boolean
  maxRadiusKm: number
  totalCount: number
  shownCount: number
}

const DISTANCE_CHOICES_KM = [1, 2, 5, 10, 15, 30]

const SORT_LABELS: Record<SortOption, string> = {
  nearest: 'Nearest first',
  name: 'Name (A to Z)',
  rating: 'Highest rated',
}

export default function FilterPanel({
  filters,
  onChange,
  onClear,
  availableAmenities,
  ratingsAvailable,
  maxRadiusKm,
  totalCount,
  shownCount,
}: FilterPanelProps) {
  const [isOpen, setIsOpen] = useState(false)

  const update = (patch: Partial<HotelFilters>) => onChange({ ...filters, ...patch })
  const activeCount = countActiveFilters(filters)

  // Only offer distances that are smaller than the area we searched
  const distanceChoices = DISTANCE_CHOICES_KM.filter((km) => km < maxRadiusKm)

  const toggleAmenity = (amenity: string) => {
    update({
      amenities: filters.amenities.includes(amenity)
        ? filters.amenities.filter((item) => item !== amenity)
        : [...filters.amenities, amenity],
    })
  }

  // "Highest rated" only makes sense when some hotel has a rating
  const sortOptions: SortOption[] = ratingsAvailable
    ? ['nearest', 'name', 'rating']
    : ['nearest', 'name']

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        {/* Name search */}
        <div className="relative flex-1">
          <label htmlFor="hotel-name-filter" className="sr-only">
            Search hotels by name
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="hotel-name-filter"
            type="text"
            value={filters.query}
            onChange={(event) => update({ query: event.target.value })}
            placeholder="Search by hotel name"
            className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-10 text-slate-800 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => update({ query: '' })}
              aria-label="Clear name search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Sort */}
        <div>
          <label htmlFor="hotel-sort" className="sr-only">
            Sort hotels
          </label>
          <select
            id="hotel-sort"
            value={filters.sort}
            onChange={(event) => update({ sort: event.target.value as SortOption })}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-700 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          >
            {sortOptions.map((option) => (
              <option key={option} value={option}>
                {SORT_LABELS[option]}
              </option>
            ))}
          </select>
        </div>

        {/* Open or close the extra filters */}
        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          aria-controls="more-filters"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 font-semibold text-slate-700 transition hover:border-brand-500 hover:text-brand-700"
        >
          <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
          Filters
          {activeCount > 0 && (
            <span className="rounded-full bg-brand-600 px-2 py-0.5 text-xs text-white">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id="more-filters"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="mt-4 grid gap-6 border-t border-slate-200 pt-4 md:grid-cols-2">
              {/* Distance */}
              <div>
                <label
                  htmlFor="max-distance"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Maximum distance
                </label>
                <select
                  id="max-distance"
                  value={filters.maxDistanceKm === null ? 'any' : String(filters.maxDistanceKm)}
                  onChange={(event) =>
                    update({
                      maxDistanceKm: event.target.value === 'any' ? null : Number(event.target.value),
                    })
                  }
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-700 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                >
                  <option value="any">Any distance (within {maxRadiusKm} km)</option>
                  {distanceChoices.map((km) => (
                    <option key={km} value={km}>
                      Within {km} km
                    </option>
                  ))}
                </select>
              </div>

              {/* Phone and rating */}
              <div className="space-y-4">
                <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={filters.hasPhone}
                    onChange={(event) => update({ hasPhone: event.target.checked })}
                    className="h-5 w-5 rounded border-slate-300 accent-brand-600"
                  />
                  <Phone className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  Has a phone number
                </label>

                {ratingsAvailable ? (
                  <div>
                    <label
                      htmlFor="min-rating"
                      className="block text-sm font-semibold text-slate-700"
                    >
                      Minimum rating
                    </label>
                    <select
                      id="min-rating"
                      value={filters.minRating === null ? 'any' : String(filters.minRating)}
                      onChange={(event) =>
                        update({
                          minRating: event.target.value === 'any' ? null : Number(event.target.value),
                        })
                      }
                      className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-700 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                    >
                      <option value="any">Any rating</option>
                      <option value="3">3 stars and up</option>
                      <option value="4">4 stars and up</option>
                    </select>
                  </div>
                ) : (
                  <p className="text-xs italic text-slate-500">
                    Ratings are not available for these hotels, so there is no rating filter.
                  </p>
                )}
              </div>

              {/* Amenities */}
              <div className="md:col-span-2">
                <p className="text-sm font-semibold text-slate-700">Amenities</p>
                {availableAmenities.length > 0 ? (
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {availableAmenities.map((amenity) => {
                      const selected = filters.amenities.includes(amenity)
                      return (
                        <li key={amenity}>
                          <button
                            type="button"
                            onClick={() => toggleAmenity(amenity)}
                            aria-pressed={selected}
                            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                              selected
                                ? 'border-brand-600 bg-brand-600 text-white'
                                : 'border-slate-300 bg-white text-slate-700 hover:border-brand-500'
                            }`}
                          >
                            {amenity}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <p className="mt-2 text-xs italic text-slate-500">
                    None of these hotels have amenity details recorded, so there is nothing to
                    filter by. Contact the property to ask what it offers.
                  </p>
                )}
              </div>

              <div className="md:col-span-2">
                <button
                  type="button"
                  onClick={onClear}
                  disabled={activeCount === 0}
                  className="text-sm font-semibold text-brand-600 hover:text-brand-700 disabled:cursor-not-allowed disabled:text-slate-400"
                >
                  Clear all filters
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="mt-3 text-xs text-slate-500" aria-live="polite">
        Showing {shownCount} of {totalCount} hotels
      </p>
    </div>
  )
}