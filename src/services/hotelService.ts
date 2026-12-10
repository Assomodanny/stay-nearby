import type { Hotel } from '../types/hotel'
import type { Coordinates } from '../types/location'
import { calculateDistanceKm } from '../utils/distance'

// Public Overpass servers. Any of them can be busy at any time,
// so we ask all of them at once and use whichever answers first.
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
]

const REQUEST_TIMEOUT_MS = 15000
const CACHE_TTL_MS = 10 * 60 * 1000 // 10 minutes
const ACCOMMODATION_TYPES = ['hotel', 'motel', 'guest_house', 'hostel']

type Tags = Record<string, string | undefined>

interface OverpassElement {
  type: 'node' | 'way' | 'relation'
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Tags
}

interface OverpassResponse {
  elements: OverpassElement[]
  remark?: string
}

interface NominatimPlace {
  osm_type: 'node' | 'way' | 'relation'
  osm_id: number
  lat: string
  lon: string
  name?: string
  category?: string
  type?: string
  extratags?: Tags
  address?: Tags
}

interface CacheEntry {
  timestamp: number
  hotels: Hotel[]
}

const cache = new Map<string, CacheEntry>()
const inFlight = new Map<string, Promise<Hotel[]>>()

/* ---------- Shared helpers ---------- */

function normaliseWebsite(raw?: string): string | undefined {
  const value = raw?.trim()
  if (!value) return undefined
  return /^https?:\/\//i.test(value) ? value : `https://${value}`
}

/** Only lists amenities that OpenStreetMap actually records for this place. */
function buildAmenities(tags: Tags): string[] {
  const amenities: string[] = []
  if (['wlan', 'wired', 'yes'].includes(tags.internet_access ?? '')) amenities.push('Wi-Fi')
  if (tags.air_conditioning === 'yes') amenities.push('Air conditioning')
  if (tags.swimming_pool === 'yes') amenities.push('Swimming pool')
  if (tags.wheelchair === 'yes') amenities.push('Wheelchair accessible')
  return amenities
}

/** Recalculates distances from the user's exact position and sorts nearest first. */
function withDistances(hotels: Hotel[], origin: Coordinates): Hotel[] {
  return hotels
    .map((hotel) => ({
      ...hotel,
      distanceKm: calculateDistanceKm(origin, hotel.coordinates),
    }))
    .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0))
}

/* ---------- Source 1: Overpass ---------- */

function buildQuery(origin: Coordinates, radiusMeters: number): string {
  const around = `(around:${radiusMeters},${origin.latitude},${origin.longitude})`
  const lines = ACCOMMODATION_TYPES.map((type) => `nwr["tourism"="${type}"]${around};`).join('')
  return `[out:json][timeout:12];(${lines});out center tags;`
}

function buildOverpassAddress(tags: Tags): string | undefined {
  const street = [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ')
  const parts = [street, tags['addr:suburb'], tags['addr:city']].filter(Boolean)
  return parts.length > 0 ? parts.join(', ') : undefined
}

function toHotelFromOverpass(element: OverpassElement, origin: Coordinates): Hotel | null {
  const tags = element.tags ?? {}
  const name = tags.name?.trim()
  const latitude = element.lat ?? element.center?.lat
  const longitude = element.lon ?? element.center?.lon

  // Without a name or position there is nothing useful to show.
  if (!name || latitude === undefined || longitude === undefined) return null

  const coordinates: Coordinates = { latitude, longitude }

  return {
    id: `osm-${element.type}-${element.id}`,
    name,
    coordinates,
    address: buildOverpassAddress(tags),
    phone: tags.phone ?? tags['contact:phone'],
    website: normaliseWebsite(tags.website ?? tags['contact:website']),
    rating: undefined, // OpenStreetMap has no reliable ratings, so we never invent one
    amenities: buildAmenities(tags),
    distanceKm: calculateDistanceKm(origin, coordinates),
    source: 'live',
  }
}

async function queryOverpass(endpoint: string, query: string): Promise<OverpassResponse> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  const host = new URL(endpoint).host

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      body: new URLSearchParams({ data: query }),
      signal: controller.signal,
    })

    // Read as text first: busy servers sometimes send an XML/HTML error page, not JSON.
    const text = await response.text()

    if (!response.ok) throw new Error(`${host} answered with HTTP ${response.status}`)

    if (text.trimStart().startsWith('<')) {
      const message = text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160)
      throw new Error(`${host} sent an error page: ${message}`)
    }

    const json = JSON.parse(text) as OverpassResponse
    if (json.elements.length === 0 && json.remark?.includes('runtime error')) {
      throw new Error(`${host} reported: ${json.remark}`)
    }
    return json
  } finally {
    clearTimeout(timer)
  }
}

async function loadFromOverpass(origin: Coordinates, radiusMeters: number): Promise<Hotel[]> {
  const query = buildQuery(origin, radiusMeters)

  // Promise.any uses the first server that succeeds, and only fails if all of them fail.
  const json = await Promise.any(
    OVERPASS_ENDPOINTS.map((endpoint) => queryOverpass(endpoint, query)),
  )

  return json.elements
    .map((element) => toHotelFromOverpass(element, origin))
    .filter((hotel): hotel is Hotel => hotel !== null)
}

/* ---------- Source 2: Nominatim (backup) ---------- */

function toHotelFromNominatim(place: NominatimPlace, origin: Coordinates): Hotel | null {
  const name = place.name?.trim()
  const isAccommodation =
    place.category === 'tourism' && ACCOMMODATION_TYPES.includes(place.type ?? '')
  if (!name || !isAccommodation) return null

  const coordinates: Coordinates = {
    latitude: Number(place.lat),
    longitude: Number(place.lon),
  }
  const extra = place.extratags ?? {}
  const address = place.address ?? {}
  const addressParts = [
    address.road,
    address.suburb,
    address.city ?? address.town ?? address.village,
  ].filter(Boolean)

  return {
    id: `osm-${place.osm_type}-${place.osm_id}`,
    name,
    coordinates,
    address: addressParts.length > 0 ? addressParts.join(', ') : undefined,
    phone: extra.phone ?? extra['contact:phone'],
    website: normaliseWebsite(extra.website ?? extra['contact:website']),
    rating: undefined,
    amenities: buildAmenities(extra),
    distanceKm: calculateDistanceKm(origin, coordinates),
    source: 'live',
  }
}

async function loadFromNominatim(origin: Coordinates, radiusMeters: number): Promise<Hotel[]> {
  // Turn the radius into a square box around the user: left, top, right, bottom.
  const latDelta = radiusMeters / 111320
  const lonDelta = radiusMeters / (111320 * Math.cos((origin.latitude * Math.PI) / 180))
  const viewbox = [
    origin.longitude - lonDelta,
    origin.latitude + latDelta,
    origin.longitude + lonDelta,
    origin.latitude - latDelta,
  ].join(',')

  const params = new URLSearchParams({
    q: 'hotel',
    format: 'jsonv2',
    limit: '40',
    bounded: '1',
    viewbox,
    extratags: '1',
    addressdetails: '1',
  })

  const response = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`)
  if (!response.ok) throw new Error(`Nominatim answered with HTTP ${response.status}`)

  const places = (await response.json()) as NominatimPlace[]
  return places
    .map((place) => toHotelFromNominatim(place, origin))
    .filter((hotel): hotel is Hotel => hotel !== null)
}

/* ---------- Putting it together ---------- */

async function loadFromNetwork(origin: Coordinates, radiusMeters: number): Promise<Hotel[]> {
  try {
    return await loadFromOverpass(origin, radiusMeters)
  } catch (error) {
    // Shows the real reason for each server in the browser console.
    if (error instanceof AggregateError) {
      console.warn(
        'Overpass failed, trying backup source:',
        error.errors.map((item: unknown) => (item instanceof Error ? item.message : String(item))),
      )
    }
  }

  try {
    return await loadFromNominatim(origin, radiusMeters)
  } catch (error) {
    console.warn('Backup source failed too:', error)
    throw new Error(
      'The free map data servers are busy right now. Wait a few seconds and try again, or view the demonstration hotels.',
    )
  }
}

export async function fetchNearbyHotels(
  origin: Coordinates,
  radiusMeters: number,
): Promise<Hotel[]> {
  if (!navigator.onLine) {
    throw new Error('You appear to be offline. Check your internet connection and try again.')
  }

  // Round to about 100 m so tiny GPS changes reuse the same cached search.
  const rounded: Coordinates = {
    latitude: Number(origin.latitude.toFixed(3)),
    longitude: Number(origin.longitude.toFixed(3)),
  }
  const key = `${rounded.latitude},${rounded.longitude},${radiusMeters}`

  const cached = cache.get(key)
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return withDistances(cached.hotels, origin)
  }

  // If the same search is already running, share it instead of sending another request.
  let request = inFlight.get(key)
  if (!request) {
    request = loadFromNetwork(rounded, radiusMeters)
      .then((hotels) => {
        cache.set(key, { timestamp: Date.now(), hotels })
        return hotels
      })
      .finally(() => {
        inFlight.delete(key)
      })
    inFlight.set(key, request)
  }

  return withDistances(await request, origin)
}