import { AlertTriangle, Car, Clock, Footprints, Info, MapPin, Navigation, Route } from 'lucide-react'
import type { RouteResult, TravelMode } from '../types/routing'
import type { FetchStatus } from '../hooks/useHotels'
import { formatDistance, formatDuration } from '../utils/distance'

interface RoutePanelProps {
  mode: TravelMode
  onModeChange: (mode: TravelMode) => void
  route: RouteResult | null
  status: FetchStatus
  error: string | null
  onRetry: () => void
  hasOrigin: boolean
  originLabel: string
  destinationName: string
  waitingMessage: string
}

const MODES: { value: TravelMode; label: string; icon: typeof Car }[] = [
  { value: 'walking', label: 'Walking', icon: Footprints },
  { value: 'driving', label: 'Driving', icon: Car },
]

// A walk longer than this is probably not what a traveller wants.
const LONG_WALK_METERS = 5000

export default function RoutePanel({
  mode,
  onModeChange,
  route,
  status,
  error,
  onRetry,
  hasOrigin,
  originLabel,
  destinationName,
  waitingMessage,
}: RoutePanelProps) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      {/* Travel mode switch */}
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
        {MODES.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            onClick={() => onModeChange(value)}
            aria-pressed={mode === value}
            className={`inline-flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition ${
              mode === value ? 'bg-white text-brand-700 shadow' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {/* From and to */}
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex items-start gap-3">
          <Navigation className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Start</dt>
            <dd className="text-slate-800">{hasOrigin ? originLabel : 'Not set yet'}</dd>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Destination
            </dt>
            <dd className="text-slate-800">{destinationName}</dd>
          </div>
        </div>
      </dl>

      <div className="mt-6 border-t border-slate-200 pt-5" aria-live="polite">
        {!hasOrigin && (
          <p className="flex items-start gap-2 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {waitingMessage}
          </p>
        )}

        {hasOrigin && (status === 'loading' || status === 'idle') && (
          <div className="animate-pulse space-y-3" role="status" aria-label="Finding route">
            <div className="h-6 w-1/2 rounded bg-slate-200" />
            <div className="h-4 w-full rounded bg-slate-200" />
            <div className="h-4 w-5/6 rounded bg-slate-200" />
            <div className="h-4 w-2/3 rounded bg-slate-200" />
          </div>
        )}

        {hasOrigin && status === 'error' && (
          <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            <p className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {error}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onRetry}
                className="rounded-lg bg-red-600 px-3 py-2 font-semibold text-white hover:bg-red-700"
              >
                Try again
              </button>
              <button
                type="button"
                onClick={() => onModeChange(mode === 'walking' ? 'driving' : 'walking')}
                className="rounded-lg border border-red-200 bg-white px-3 py-2 font-semibold text-red-700 hover:bg-red-50"
              >
                Try {mode === 'walking' ? 'driving' : 'walking'} instead
              </button>
            </div>
          </div>
        )}

        {hasOrigin && status === 'success' && route && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-brand-50 p-4">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase text-brand-700">
                  <Route className="h-4 w-4" aria-hidden="true" />
                  Distance
                </p>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {formatDistance(route.distanceMeters / 1000)}
                </p>
              </div>
              <div className="rounded-xl bg-brand-50 p-4">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase text-brand-700">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  Estimated time
                </p>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {formatDuration(route.durationSeconds)}
                </p>
              </div>
            </div>

            {route.mode === 'walking' && route.distanceMeters > LONG_WALK_METERS && (
              <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                This is a long walk. Consider driving or taking a taxi, especially at night.
              </p>
            )}

            <h2 className="mt-6 text-sm font-bold uppercase tracking-wide text-slate-500">
              Directions
            </h2>
            <ol className="mt-3 max-h-80 space-y-3 overflow-y-auto pr-1">
              {route.steps.map((step, index) => (
                <li key={index} className="flex gap-3 text-sm">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                    {index + 1}
                  </span>
                  <span className="flex-1 text-slate-800">{step.instruction}</span>
                  {step.distanceMeters > 0 && (
                    <span className="shrink-0 text-slate-500">
                      {formatDistance(step.distanceMeters / 1000)}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </>
        )}
      </div>

      <p className="mt-6 text-xs text-slate-500">
        Routes are estimates and don’t include traffic. Routing by OSRM (FOSSGIS). Map data ©
        OpenStreetMap contributors.
      </p>
    </div>
  )
}