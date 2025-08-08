"use client"

import { useEffect } from "react"
import { useAuth } from "@/lib/auth/context"
import { useRouter } from "@/lib/routing/router"

export function HomePage() {
  const { user, isAuthenticated, isLoading } = useAuth()
  const { navigate } = useRouter()

  useEffect(() => {
    if (isLoading) {
      // Still loading, don't redirect yet
      return
    }

    if (isAuthenticated && user) {
      // User is authenticated, redirect to appropriate dashboard
      switch (user.role) {
        case "ADMIN":
          navigate("/dashboard/admin", true)
          break
        case "AGENCY":
          navigate("/dashboard/agency", true)
          break
        case "MINISTRY":
          navigate("/dashboard/fm", true)
          break
        case "MISSION_OPERATOR":
          navigate("/dashboard/hq", true)
          break
        default:
          navigate("/dashboard/admin", true)
      }
    } else {
      // User is not authenticated, redirect to login
      navigate("/login", true)
    }
  }, [user, isAuthenticated, isLoading, navigate])

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Emergency Travel Document System
        </h1>
        <p className="text-gray-600">
          {isLoading ? "Loading..." : "Redirecting..."}
        </p>
      </div>
    </div>
  )
}
