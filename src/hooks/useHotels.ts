import { useCallback, useEffect, useState } from 'react'
import type { Hotel } from '../types/hotel'
import type { Coordinates } from '../types/location'
import { fetchNearbyHotels } from '../services/hotelService'
import { sampleHotels } from '../data/sampleHotels'
import { writeStorage } from '../utils/storage'

export type FetchStatus = 'idle' | 'loading' | 'success' | 'error'

// The details and directions pages will read this to find a hotel by its id.
export const LAST_RESULTS_KEY = 'staynearby:lastResults'

export function useHotels(origin: Coordinates | null, radiusMeters: number) {
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [status, setStatus] = useState<FetchStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [isDemo, setIsDemo] = useState(false)
  const [retryCount, setRetryCount] = useState(0)

  const latitude = origin?.latitude
  const longitude = origin?.longitude

  useEffect(() => {
    if (latitude === undefined || longitude === undefined) return

    // Lets us ignore the result if the user searches again before this one finishes.
    let cancelled = false
    setStatus('loading')
    setError(null)
    setIsDemo(false)

    fetchNearbyHotels({ latitude, longitude }, radiusMeters)
      .then((result) => {
        if (cancelled) return
        setHotels(result)
        setStatus('success')
        writeStorage(LAST_RESULTS_KEY, result)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setHotels([])
        setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
        setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [latitude, longitude, radiusMeters, retryCount])

  const retry = useCallback(() => setRetryCount((count) => count + 1), [])

  /** Fallback when the live service fails. These are clearly labelled demonstration hotels. */
  const showDemo = useCallback(() => {
    setHotels(sampleHotels)
    setIsDemo(true)
    setError(null)
    setStatus('success')
  }, [])

  return { hotels, status, error, isDemo, retry, showDemo }
}