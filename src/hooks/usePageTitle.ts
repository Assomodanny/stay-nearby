import { useEffect } from 'react'

/** Sets the browser tab title, e.g. "Nearby Hotels | StayNearby". */
export function usePageTitle(title: string): void {
  useEffect(() => {
    document.title = `${title} | StayNearby`
  }, [title])
}