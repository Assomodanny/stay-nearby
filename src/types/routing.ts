export type TravelMode = 'walking' | 'driving'

export interface RouteStep {
  instruction: string
  distanceMeters: number
}

export interface RouteResult {
  mode: TravelMode
  distanceMeters: number
  durationSeconds: number
  // Each point is [latitude, longitude], the format Leaflet expects
  geometry: [number, number][]
  steps: RouteStep[]
}