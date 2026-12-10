import { useCallback, useEffect, useState } from 'react'
import type { Coordinates } from '../types/location'
import type { RouteResult, TravelMode } from '../types/routing'
import { fetchRoute } from '../services/routingService'
import type { FetchStatus } from './useHotels'

export function useRoute(
  origin: Coordinates | null,
  destination: Coordinates | null,
  mode: TravelMode,
) {
  const [route, setRoute] = useState<RouteResult | null>(null)
  const [status, setStatus] = useState<FetchStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  const fromLat = origin?.latitude
  const fromLon = origin?.longitude
  const toLat = destination?.latitude
  const toLon = destination?.longitude

  useEffect(() => {
    if (
      fromLat === undefined ||
      fromLon === undefined ||
      toLat === undefined ||
      toLon === undefined
    ) {
      return
    }

    let cancelled = false
    // Clear the old route first, so a walking route is never shown under "Driving".
    setRoute(null)
    setStatus('loading')
    setError(null)

    fetchRoute(
      { latitude: fromLat, longitude: fromLon },
      { latitude: toLat, longitude: toLon },
      mode,
    )
      .then((result) => {
        if (cancelled) return
        setRoute(result)
        setStatus('success')
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
        setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [fromLat, fromLon, toLat, toLon, mode, retryCount])

  const retry = useCallback(() => setRetryCount((count) => count + 1), [])

  return { route, status, error, retry }
}