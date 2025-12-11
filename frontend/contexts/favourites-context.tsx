"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import type { Product } from "@/lib/mock-data"

interface FavouritesContextType {
  favourites: Product[]
  addToFavourites: (product: Product) => void
  removeFromFavourites: (productId: string) => void
  clearFavourites: () => void
  isFavourite: (productId: string) => boolean
  totalFavourites: number
}

const FavouritesContext = createContext<FavouritesContextType | undefined>(undefined)

export function FavouritesProvider({ children }: { children: ReactNode }) {
  const [favourites, setFavourites] = useState<Product[]>([])

  const addToFavourites = (product: Product) => {
    setFavourites((prev) => {
      if (prev.find((p) => p.id === product.id)) return prev
      return [...prev, product]
    })
  }

  const removeFromFavourites = (productId: string) => {
    setFavourites((prev) => prev.filter((p) => p.id !== productId))
  }

  const clearFavourites = () => {
    setFavourites([])
  }

  const isFavourite = (productId: string) => {
    return favourites.some((p) => p.id === productId)
  }

  const totalFavourites = favourites.length

  return (
    <FavouritesContext.Provider
      value={{
        favourites,
        addToFavourites,
        removeFromFavourites,
        clearFavourites,
        isFavourite,
        totalFavourites,
      }}
    >
      {children}
    </FavouritesContext.Provider>
  )
}

export function useFavourites() {
  const context = useContext(FavouritesContext)
  if (!context) {
    throw new Error("useFavourites must be used within a FavouritesProvider")
  }
  return context
}
