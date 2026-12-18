import { createContext, useContext } from 'react'
import type { Event } from './api/types'

export type Favorites = {
  items: Event[]
  status: 'loading' | 'ready' | 'error'
  retry: () => void
  pending: string[]
  toggle: (event: Event) => Promise<boolean>
}

export const FavoritesContext = createContext<Favorites | null>(null)

export function useFavorites() {
  return useContext(FavoritesContext)
}
