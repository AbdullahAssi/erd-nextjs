"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"

interface AuthWrapperProps {
  children: React.ReactNode
  requiredRole?: string
}

export function AuthWrapper({ children, requiredRole }: AuthWrapperProps) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userRole, setUserRole] = useState<string | null>(null)

  useEffect(() => {
    // Check for demo user in localStorage first
    const demoUser = localStorage.getItem("demoUser")
    
    if (demoUser) {
      try {
        const user = JSON.parse(demoUser)
        setUserRole(user.role)
        setIsAuthenticated(true)
      } catch (error) {
        console.error("Error parsing demo user:", error)
        localStorage.removeItem("demoUser")
      }
    } else if (status === "authenticated" && session?.user) {
      // Use NextAuth session
      const role = (session.user as any)?.role
      console.log("NextAuth session role:", role) // Debug log
      setUserRole(role)
      setIsAuthenticated(true)
    } else if (status === "unauthenticated") {
      // Not authenticated, redirect to login
      console.log("User not authenticated, redirecting to login") // Debug log
      router.push("/login")
    }
  }, [session, status, router])

  // Check if user has required role
  useEffect(() => {
    if (isAuthenticated && requiredRole && userRole !== requiredRole) {
      console.log(`User role ${userRole} doesn't match required role ${requiredRole}`) // Debug log
      // User doesn't have required role, redirect to appropriate dashboard
      switch (userRole) {
        case "ADMIN":
          router.push("/admin")
          break
        case "AGENCY":
          router.push("/agency")
          break
        case "MINISTRY":
          router.push("/ministry")
          break
        case "MISSION_OPERATOR":
          router.push("/hq")
          break
        default:
          router.push("/admin")
      }
    }
  }, [isAuthenticated, userRole, requiredRole, router])

  // Show loading while checking authentication
  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Loading...</h2>
          <p className="text-gray-600">Checking authentication...</p>
        </div>
      </div>
    )
  }

  // If not authenticated and not loading, show loading while redirecting
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Redirecting...</h2>
          <p className="text-gray-600">Please wait...</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
