"use client"

import useSWR from "swr"
import { orderService } from "@/lib/api-services"
import type { Order } from "@/lib/types"
import { mockOrders } from "@/lib/mock-data"

// Transform mock orders to match the Order type
function transformMockOrders(): Order[] {
  return mockOrders.map((order) => ({
    id: order.id,
    user_id: "mock-user",
    items: order.items.map((item) => ({
      product_id: item.product.id,
      product_name: item.product.name,
      quantity: item.quantity,
      price: item.product.price,
    })),
    total: order.total,
    tax: order.tax,
    status: order.status,
    shipping_address: order.shippingAddress,
    payment_method: "COD",
    created_at: order.createdAt,
    updated_at: order.createdAt,
  }))
}

export function useOrders() {
  const { data, error, isLoading, mutate } = useSWR(
    "orders",
    async () => {
      try {
        return await orderService.getMyOrders()
      } catch {
        // Fallback to mock data
        return transformMockOrders()
      }
    },
    {
      revalidateOnFocus: false,
    },
  )

  return {
    orders: data || [],
    isLoading,
    isError: error,
    mutate,
  }
}

export function useOrder(id: string) {
  const { data, error, isLoading, mutate } = useSWR(
    id ? ["order", id] : null,
    async () => {
      try {
        return await orderService.getById(id)
      } catch {
        // Fallback to mock data
        const mockOrder = transformMockOrders().find((o) => o.id === id)
        return mockOrder
      }
    },
    {
      revalidateOnFocus: false,
    },
  )

  return {
    order: data,
    isLoading,
    isError: error,
    mutate,
  }
}
