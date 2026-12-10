import type { Coordinates } from '../types/location'
import type { RouteResult, RouteStep, TravelMode } from '../types/routing'

// Separate servers for each travel mode, so a walking request never gets a car route.
const BASE_URLS: Record<TravelMode, string> = {
  driving: 'https://routing.openstreetmap.de/routed-car',
  walking: 'https://routing.openstreetmap.de/routed-foot',
}

const REQUEST_TIMEOUT_MS = 15000

interface OsrmManeuver {
  type: string
  modifier?: string
  exit?: number
}

interface OsrmStep {
  distance: number
  name: string
  maneuver: OsrmManeuver
}

interface OsrmRoute {
  distance: number
  duration: number
  geometry: { coordinates: [number, number][] }
  legs: { steps: OsrmStep[] }[]
}

interface OsrmResponse {
  code: string
  routes?: OsrmRoute[]
}

const routeCache = new Map<string, RouteResult>()

/** OSRM gives us a manoeuvre type, not a sentence, so we write the sentence ourselves. */
function describeStep(step: OsrmStep): string {
  const { type, modifier, exit } = step.maneuver
  const road = step.name ? ` on ${step.name}` : ''
  const onto = step.name ? ` onto ${step.name}` : ''

  switch (type) {
    case 'depart':
      return `Head out${road}`
    case 'arrive':
      return 'Arrive at your destination'
    case 'turn':
    case 'end of road':
      return modifier === 'uturn'
        ? `Make a U-turn${road}`
        : `Turn ${modifier ?? 'ahead'}${onto}`
    case 'fork':
      return `Keep ${modifier ?? 'straight'} at the fork${onto}`
    case 'merge':
      return `Merge${onto}`
    case 'on ramp':
    case 'off ramp':
      return `Take the ramp${onto}`
    case 'roundabout':
    case 'rotary':
    case 'roundabout turn':
      return exit
        ? `At the roundabout, take exit ${exit}${onto}`
        : `Enter the roundabout${onto}`
    default:
      return `Continue${road}`
  }
}

export async function fetchRoute(
  from: Coordinates,
  to: Coordinates,
  mode: TravelMode,
): Promise<RouteResult> {
  if (!navigator.onLine) {
    throw new Error('You appear to be offline. Check your internet connection and try again.')
  }

  const key = [
    mode,
    from.latitude.toFixed(4),
    from.longitude.toFixed(4),
    to.latitude.toFixed(4),
    to.longitude.toFixed(4),
  ].join(',')

  const cached = routeCache.get(key)
  if (cached) return cached

  // Note: OSRM expects longitude first, then latitude.
  const coordinates = `${from.longitude},${from.latitude};${to.longitude},${to.latitude}`
  // The word "driving" in this URL is required by OSRM but ignored here.
  // The mode really comes from the server we chose (routed-car or routed-foot).
  const url = `${BASE_URLS[mode]}/route/v1/driving/${coordinates}?overview=full&geometries=geojson&steps=true`

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  let response: Response
  try {
    response = await fetch(url, { signal: controller.signal })
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === 'AbortError'
    throw new Error(
      timedOut
        ? `The ${mode} route service took too long to respond. Please try again.`
        : `We could not reach the ${mode} route service. Check your connection and try again.`,
    )
  } finally {
    clearTimeout(timer)
  }

  if (response.status === 429) {
    throw new Error('The route service is busy. Wait a few seconds and try again.')
  }
  if (!response.ok) {
    throw new Error(`The ${mode} route service is not available right now (error ${response.status}).`)
  }

  const data = (await response.json()) as OsrmResponse

  if (data.code === 'NoRoute') {
    throw new Error(`No ${mode} route could be found between these two points.`)
  }

  const best = data.routes?.[0]
  if (data.code !== 'Ok' || !best) {
    throw new Error(`The route service could not plan this ${mode} route. Try another start point.`)
  }

  const steps: RouteStep[] = best.legs
    .flatMap((leg) => leg.steps)
    .map((step) => ({
      instruction: describeStep(step),
      distanceMeters: step.distance,
    }))

  const result: RouteResult = {
    mode,
    distanceMeters: best.distance,
    durationSeconds: best.duration,
    // GeoJSON is [longitude, latitude]. Leaflet wants [latitude, longitude].
    geometry: best.geometry.coordinates.map(([lon, lat]): [number, number] => [lat, lon]),
    steps,
  }

  routeCache.set(key, result)
  return result
}