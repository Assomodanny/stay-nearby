export interface Coordinates {
  latitude: number
  longitude: number
}

export interface NamedLocation extends Coordinates {
  label: string
}

export type GeolocationStatus =
  | 'idle'
  | 'loading'
  | 'success'
  | 'denied'
  | 'unavailable'
  | 'error'