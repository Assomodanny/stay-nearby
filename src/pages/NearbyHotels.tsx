import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  BedDouble,
  Info,
  List,
  Map as MapIcon,
  MapPinOff,
  SearchX,
  WifiOff,
} from 'lucide-react'
import SearchBar from '../components/SearchBar'
import LocationButton from '../components/LocationButton'
import LoadingSkeleton from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import FilterPanel from '../components/FilterPanel'
import HotelList from '../components/HotelList'
import HotelMap from '../components/HotelMap'
import { useGeolocation } from '../hooks/useGeolocation'
import { useHotels } from '../hooks/useHotels'
import { useFavorites } from '../hooks/useFavorites'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { geocodePlace } from '../services/locationService'
import {
  applyFilters,
  DEFAULT_FILTERS,
  getAvailableAmenities,
  hasAnyRating,
} from '../utils/filterHotels'
import type { HotelFilters } from '../utils/filterHotels'

const RADIUS_OPTIONS_METERS = [5000, 15000, 30000]

export default function NearbyHotels() {
  const [searchParams] = useSearchParams()
  const { status: geoStatus, coordinates, errorMessage: geoError, locate, setManualLocation } =
    useGeolocation()

  const [radiusIndex, setRadiusIndex] = useState(0)
  const radiusMeters = RADIUS_OPTIONS_METERS[radiusIndex] ?? 5000

  const [placeName, setPlaceName] = useState<string | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list')
  const [filters, setFilters] = useState<HotelFilters>(DEFAULT_FILTERS)
  const isDesktop = useMediaQuery('(min-width: 1024px)')

  const { hotels, status, error, isDemo, retry, showDemo } = useHotels(coordinates, radiusMeters)
  const { isFavorite, toggleFavorite } = useFavorites()

  // Work out what the filter panel can offer, and which hotels pass the filters
  const availableAmenities = useMemo(() => getAvailableAmenities(hotels), [hotels])
  const ratingsAvailable = useMemo(() => hasAnyRating(hotels), [hotels])
  const filteredHotels = useMemo(() => applyFilters(hotels, filters), [hotels, filters])

  const clearFilters = () => setFilters(DEFAULT_FILTERS)

  const handleLocate = async () => {
    setPlaceName(null)
    setSearchError(null)
    setSelectedId(null)
    setRadiusIndex(0)
    clearFilters()
    await locate()
  }

  const handleSearch = async (query: string) => {
    setIsSearching(true)
    setSearchError(null)
    setSelectedId(null)
    setRadiusIndex(0)
    clearFilters()

    try {
      const place = await geocodePlace(query)
      if (!place) {
        setSearchError(`We couldn't find “${query}”. Try a nearby city or a more specific area.`)
        return
      }
      setManualLocation(place)
      setPlaceName(place.label)
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'The search failed. Please try again.')
    } finally {
      setIsSearching(false)
    }
  }

  // From a card button: select the hotel, and on phones switch to the map
  const handleShowOnMap = (id: string) => {
    setSelectedId(id)
    if (!isDesktop) setMobileView('map')
  }

  // Runs once when arriving from the landing page buttons (?locate=true or ?q=...)
  const hasAutoRun = useRef(false)
  useEffect(() => {
    if (hasAutoRun.current) return
    hasAutoRun.current = true

    const query = searchParams.get('q')
    if (searchParams.get('locate') === 'true') {
      void handleLocate()
    } else if (query) {
      void handleSearch(query)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // When a marker is clicked on desktop, scroll its card into view
  useEffect(() => {
    if (!selectedId || !isDesktop) return
    document
      .getElementById(`hotel-${selectedId}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [selectedId, isDesktop])

  const isLocating = geoStatus === 'loading'
  const locationFailed =
    geoStatus === 'denied' || geoStatus === 'unavailable' || geoStatus === 'error'
  const nextRadius = RADIUS_OPTIONS_METERS[radiusIndex + 1]

  const renderResults = () => {
    if (isLocating || isSearching) {
      return <LoadingSkeleton count={3} />
    }

    if (locationFailed && !coordinates) {
      return (
        <EmptyState
          icon={MapPinOff}
          title={geoStatus === 'denied' ? 'Location access is off' : 'We couldn’t find your location'}
          message={`${geoError ?? ''} You can still find hotels by typing a city, area, or destination in the search box above.`}
        />
      )
    }

    if (!coordinates) {
      return (
        <EmptyState
          icon={BedDouble}
          title="Let’s find your stay"
          message="Share your location to see hotels around you, or type a city or area above."
        />
      )
    }

    if (status === 'loading') return <LoadingSkeleton />

    if (status === 'error') {
      const offline = !navigator.onLine
      return (
        <EmptyState
          icon={offline ? WifiOff : AlertTriangle}
          title={offline ? 'You’re offline' : 'Something went wrong'}
          message={error ?? 'Please try again.'}
        >
          <button
            type="button"
            onClick={retry}
            className="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={showDemo}
            className="rounded-xl border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 hover:border-brand-500"
          >
            Show demonstration hotels
          </button>
        </EmptyState>
      )
    }

    if (status === 'success' && hotels.length === 0) {
      return (
        <EmptyState
          icon={BedDouble}
          title="No hotels found nearby"
          message={`We found no listed hotels within ${radiusMeters / 1000} km. OpenStreetMap coverage varies by area, so some places may be missing.`}
        >
          {nextRadius !== undefined && (
            <button
              type="button"
              onClick={() => setRadiusIndex((index) => index + 1)}
              className="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Search within {nextRadius / 1000} km
            </button>
          )}
        </EmptyState>
      )
    }

    const showList = isDesktop || mobileView === 'list'
    const showMap = isDesktop || mobileView === 'map'

    return (
      <>
        {isDemo && (
          <p className="mb-4 flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
            <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
            These are demonstration hotels, not live results.
          </p>
        )}

        <div className="mb-6">
          <FilterPanel
            filters={filters}
            onChange={setFilters}
            onClear={clearFilters}
            availableAmenities={availableAmenities}
            ratingsAvailable={ratingsAvailable}
            maxRadiusKm={radiusMeters / 1000}
            totalCount={hotels.length}
            shownCount={filteredHotels.length}
          />
        </div>

        {filteredHotels.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No hotels match your filters"
            message="Try removing a filter or searching for a different name."
          >
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Clear all filters
            </button>
          </EmptyState>
        ) : (
          <>
            {/* List / Map switch, phones and tablets only */}
            {!isDesktop && (
              <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-slate-200 p-1">
                <button
                  type="button"
                  onClick={() => setMobileView('list')}
                  aria-pressed={mobileView === 'list'}
                  className={`inline-flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition ${
                    mobileView === 'list' ? 'bg-white text-brand-700 shadow' : 'text-slate-600'
                  }`}
                >
                  <List className="h-4 w-4" aria-hidden="true" /> List
                </button>
                <button
                  type="button"
                  onClick={() => setMobileView('map')}
                  aria-pressed={mobileView === 'map'}
                  className={`inline-flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition ${
                    mobileView === 'map' ? 'bg-white text-brand-700 shadow' : 'text-slate-600'
                  }`}
                >
                  <MapIcon className="h-4 w-4" aria-hidden="true" /> Map
                </button>
              </div>
            )}

            <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-6">
              {showList && (
                <div className="lg:max-h-[75vh] lg:overflow-y-auto lg:pr-2">
                  <HotelList
                    hotels={filteredHotels}
                    isFavorite={isFavorite}
                    onToggleFavorite={toggleFavorite}
                    selectedId={selectedId}
                    onSelect={handleShowOnMap}
                    compact={isDesktop}
                  />
                </div>
              )}

              {showMap && (
                <div className="h-[70vh] lg:sticky lg:top-24 lg:h-[75vh]">
                  <HotelMap
                    hotels={filteredHotels}
                    userLocation={isDemo ? null : coordinates}
                    originLabel={placeName ? `Search area: ${placeName}` : 'You are here'}
                    selectedId={selectedId}
                    onSelect={setSelectedId}
                  />
                </div>
              )}
            </div>
          </>
        )}
      </>
    )
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">
          Hotels near {placeName ?? 'you'}
        </h1>
        {status === 'success' && hotels.length > 0 && !isDemo && (
          <p className="mt-1 text-sm text-slate-600">
            {hotels.length} found within {radiusMeters / 1000} km. Distances are straight-line
            estimates.
          </p>
        )}
      </header>

      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <LocationButton onClick={handleLocate} isLoading={isLocating} />
        <span className="text-center text-sm text-slate-400 lg:px-2">or</span>
        <div className="flex-1">
          <SearchBar onSearch={handleSearch} placeholder="Search a city, area, or destination" />
        </div>
      </div>

      {searchError && (
        <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {searchError}
        </p>
      )}

      <div className="mt-8" aria-live="polite">
        {renderResults()}
      </div>

      <p className="mt-10 flex items-start gap-2 text-xs text-slate-500">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        Hotel information comes from OpenStreetMap contributors and may be incomplete or out of
        date. StayNearby does not show room availability. Always confirm details with the property
        before traveling.
      </p>
    </section>
  )
}