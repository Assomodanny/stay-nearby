import type { Coordinates, NamedLocation } from '../types/location'

export type LocationErrorCode = 'denied' | 'unavailable' | 'timeout' | 'unsupported'

export class LocationError extends Error {
  code: LocationErrorCode

  constructor(code: LocationErrorCode, message: string) {
    super(message)
    this.name = 'LocationError'
    this.code = code
  }
}

/** Asks the browser for the user's current position. */
export function getCurrentPosition(): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new LocationError('unsupported', 'Your browser does not support location services.'))
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }),
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            reject(new LocationError('denied', 'Location permission was denied.'))
            break
          case error.POSITION_UNAVAILABLE:
            reject(new LocationError('unavailable', 'Your location could not be determined.'))
            break
          default:
            reject(new LocationError('timeout', 'Finding your location took too long.'))
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    )
  })
}

interface NominatimResult {
  lat: string
  lon: string
  display_name: string
}

/** Converts a typed place name (e.g. "Ilorin") into coordinates. Returns null if nothing is found. */
export async function geocodePlace(query: string): Promise<NamedLocation | null> {
  if (!navigator.onLine) {
    throw new Error('You appear to be offline. Check your internet connection and try again.')
  }

  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
    query,
  )}&format=jsonv2&limit=1`

  let response: Response
  try {
    response = await fetch(url)
  } catch {
    throw new Error('We could not reach the place search service. Please try again.')
  }

  if (!response.ok) {
    throw new Error('The place search service is busy right now. Please try again shortly.')
  }

  const results = (await response.json()) as NominatimResult[]
  const first = results[0]
  if (!first) return null

  return {
    latitude: Number(first.lat),
    longitude: Number(first.lon),
    // Keep just the first part, e.g. "Ilorin" instead of a very long address
    label: first.display_name.split(',')[0] ?? query,
  }
}