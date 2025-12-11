"use client"

import useSWR from "swr"
import { ratingService } from "@/lib/api-services"
import type { Rating } from "@/lib/types"
import { mockReviews } from "@/lib/mock-data"

// Transform mock reviews to Rating type
function transformMockReviews(): Rating[] {
  return mockReviews.map((review) => ({
    id: review.id,
    product_id: "mock-product",
    user_id: review.userId,
    user_name: review.userName,
    rating: review.rating,
    comment: review.comment,
    created_at: review.createdAt,
  }))
}

export function useRatings(productId: string) {
  const { data, error, isLoading, mutate } = useSWR(
    productId ? ["ratings", productId] : null,
    async () => {
      try {
        return await ratingService.getByProduct(productId)
      } catch {
        // Fallback to mock data
        return transformMockReviews()
      }
    },
    {
      revalidateOnFocus: false,
    },
  )

  const addRating = async (rating: number, comment: string) => {
    try {
      const newRating = await ratingService.addRating(productId, rating, comment)
      mutate([...(data || []), newRating])
      return { success: true }
    } catch (err) {
      return { success: false, error: err instanceof Error ? err.message : "Failed to add rating" }
    }
  }

  return {
    ratings: data || [],
    isLoading,
    isError: error,
    addRating,
    mutate,
  }
}
