import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, BedDouble, Info } from 'lucide-react'
import EmptyState from '../components/EmptyState'
import LocationButton from '../components/LocationButton'
import RouteMap from '../components/RouteMap'
import RoutePanel from '../components/RoutePanel'
import SearchBar from '../components/SearchBar'
import { useFavorites } from '../hooks/useFavorites'
import { useGeolocation } from '../hooks/useGeolocation'
import { useHotelById } from '../hooks/useHotelById'
import { useRoute } from '../hooks/useRoute'
import { geocodePlace } from '../services/locationService'
import type { TravelMode } from '../types/routing'

const CURRENT_LOCATION_LABEL = 'Your current location'

export default function Directions() {
  const { id } = useParams<{ id: string }>()
  const { favorites } = useFavorites()
  const hotel = useHotelById(id, favorites)

  const {
    status: geoStatus,
    coordinates,
    errorMessage: geoError,
    locate,
    setManualLocation,
  } = useGeolocation()

  const [mode, setMode] = useState<TravelMode>('walking')
  const [originLabel, setOriginLabel] = useState(CURRENT_LOCATION_LABEL)
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)

  const { route, status, error, retry } = useRoute(coordinates, hotel?.coordinates ?? null, mode)

  // Ask for the user's location once, as soon as they open the page
  const hasAutoLocated = useRef(false)
  useEffect(() => {
    if (hasAutoLocated.current) return
    hasAutoLocated.current = true
    void locate()
  }, [locate])

  const handleLocate = async () => {
    setSearchError(null)
    setOriginLabel(CURRENT_LOCATION_LABEL)
    await locate()
  }

  const handleStartSearch = async (query: string) => {
    setIsSearching(true)
    setSearchError(null)

    try {
      const place = await geocodePlace(query)
      if (!place) {
        setSearchError(`We couldn't find “${query}”. Try a nearby city or a more specific area.`)
        return
      }
      setManualLocation(place)
      setOriginLabel(place.label)
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'The search failed. Please try again.')
    } finally {
      setIsSearching(false)
    }
  }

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

  const isLocating = geoStatus === 'loading'
  const locationFailed =
    geoStatus === 'denied' || geoStatus === 'unavailable' || geoStatus === 'error'

  let waitingMessage = 'Choose a starting point: use your location or type a place above.'
  if (isLocating) waitingMessage = 'Finding your location…'
  else if (locationFailed) {
    waitingMessage = `${geoError ?? 'We couldn’t get your location.'} Type a starting place above instead.`
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link
        to={`/hotel/${hotel.id}`}
        className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to hotel details
      </Link>

      <h1 className="mt-4 text-3xl font-bold text-slate-900">Directions to {hotel.name}</h1>

      {hotel.source === 'sample' && (
        <p className="mt-3 flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
          <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
          This is a demonstration hotel, so the route leads to a sample location.
        </p>
      )}

      {/* Choose the starting point */}
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <LocationButton onClick={handleLocate} isLoading={isLocating} />
        <span className="text-center text-sm text-slate-400 lg:px-2">or</span>
        <div className="flex-1">
          <SearchBar onSearch={handleStartSearch} placeholder="Type a starting place" />
        </div>
      </div>

      {isSearching && <p className="mt-3 text-sm text-slate-500">Searching for that place…</p>}
      {searchError && (
        <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {searchError}
        </p>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <RoutePanel
          mode={mode}
          onModeChange={setMode}
          route={route}
          status={status}
          error={error}
          onRetry={retry}
          hasOrigin={coordinates !== null}
          originLabel={originLabel}
          destinationName={hotel.name}
          waitingMessage={waitingMessage}
        />

        <div className="order-first h-80 lg:order-none lg:sticky lg:top-24 lg:h-[34rem]">
          <RouteMap origin={coordinates} originLabel={originLabel} hotel={hotel} route={route} />
        </div>
      </div>
    </section>
  )
}