import { useState } from 'react'
import type { FormEvent } from 'react'
import { Search } from 'lucide-react'

interface SearchBarProps {
  onSearch: (query: string) => void
  placeholder?: string
}

export default function SearchBar({
  onSearch,
  placeholder = 'Enter a city, area, or destination',
}: SearchBarProps) {
  const [query, setQuery] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = query.trim()
    if (trimmed) onSearch(trimmed)
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="flex w-full items-center gap-2 rounded-2xl bg-white p-2 shadow-lg ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-brand-500"
    >
      <Search className="ml-2 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
      <label htmlFor="location-search" className="sr-only">
        Search for a location
      </label>
      <input
        id="location-search"
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent px-1 py-2 text-slate-800 outline-none placeholder:text-slate-400"
      />
      <button
        type="submit"
        disabled={!query.trim()}
        className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Search
      </button>
    </form>
  )
}