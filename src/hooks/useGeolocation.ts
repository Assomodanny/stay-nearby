import { useCallback, useState } from 'react'
import type { Coordinates, GeolocationStatus } from '../types/location'
import { getCurrentPosition, LocationError } from '../services/locationService'

export function useGeolocation() {
  const [status, setStatus] = useState<GeolocationStatus>('idle')
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const locate = useCallback(async () => {
    setStatus('loading')
    setErrorMessage(null)

    try {
      const position = await getCurrentPosition()
      setCoordinates(position)
      setStatus('success')
    } catch (error) {
      if (error instanceof LocationError) {
        setErrorMessage(error.message)
        setStatus(
          error.code === 'denied'
            ? 'denied'
            : error.code === 'timeout'
              ? 'error'
              : 'unavailable',
        )
      } else {
        setErrorMessage('Something went wrong while finding your location.')
        setStatus('error')
      }
    }
  }, [])

  /** Used when the user types a place instead of sharing their location. */
  const setManualLocation = useCallback((position: Coordinates) => {
    setCoordinates(position)
    setErrorMessage(null)
    setStatus('success')
  }, [])

  return { status, coordinates, errorMessage, locate, setManualLocation }
}