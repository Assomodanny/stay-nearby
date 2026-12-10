import { Loader2, Navigation } from 'lucide-react'

interface LocationButtonProps {
  onClick: () => void
  isLoading: boolean
}

export default function LocationButton({ onClick, isLoading }: LocationButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isLoading}
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white shadow-md transition hover:bg-brand-700 disabled:cursor-wait disabled:opacity-70"
    >
      {isLoading ? (
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
      ) : (
        <Navigation className="h-5 w-5" aria-hidden="true" />
      )}
      {isLoading ? 'Finding you…' : 'Use my location'}
    </button>
  )
}