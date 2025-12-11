"use client"

import useSWR from "swr"
import { productService } from "@/lib/api-services"
import type { Product } from "@/lib/types"
import { products as mockProducts, categories } from "@/lib/mock-data"

interface UseProductsOptions {
  category?: string
  skip?: number
  limit?: number
}

// Fallback to mock data if API fails
export function useProducts(options?: UseProductsOptions) {
  const { data, error, isLoading, mutate } = useSWR(
    ["products", options?.category, options?.skip, options?.limit],
    async () => {
      try {
        return await productService.getAll(options)
      } catch {
        // Fallback to mock data
        let result = [...mockProducts] as Product[]
        if (options?.category) {
          const categoryNames = categories.filter((c) => c.slug === options.category).map((c) => c.name)
          result = result.filter((p) => categoryNames.includes(p.category))
        }
        return result
      }
    },
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000,
    },
  )

  return {
    products: data || [],
    isLoading,
    isError: error,
    mutate,
  }
}

export function useProduct(id: string) {
  const { data, error, isLoading, mutate } = useSWR(
    id ? ["product", id] : null,
    async () => {
      try {
        return await productService.getById(id)
      } catch {
        // Fallback to mock data
        return mockProducts.find((p) => p.id === id) as Product | undefined
      }
    },
    {
      revalidateOnFocus: false,
    },
  )

  return {
    product: data,
    isLoading,
    isError: error,
    mutate,
  }
}
