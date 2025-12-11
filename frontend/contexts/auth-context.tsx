"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { User } from "@/lib/types"
import { authService } from "@/lib/api-services"

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (email: string, username: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("access_token")
      if (token) {
        try {
          const userData = await authService.getMe()
          setUser(userData)
        } catch {
          // Token invalid, clear it
          localStorage.removeItem("access_token")
        }
      }
      setIsLoading(false)
    }
    checkAuth()
  }, [])

  const login = async (usernameOrEmail: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      // Backend login requires username, not email
      const response = await authService.login(usernameOrEmail, password)
      localStorage.setItem("access_token", response.access_token)
      setUser(response.user)
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Đăng nhập thất bại",
      }
    }
  }

  const register = async (
    email: string,
    username: string,
    password: string,
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      await authService.register({ email, username, password })
      // Auto login after register - use username, not email
      return login(username, password)
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Đăng ký thất bại",
      }
    }
  }

  const logout = () => {
    localStorage.removeItem("access_token")
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
