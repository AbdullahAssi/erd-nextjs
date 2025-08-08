"use client"

import React from "react"
import { useAuth } from "../auth/context"
import { useRouter } from "./router"

interface RouteGuardProps {
  children: React.ReactNode
  allowedRoles?: string[]
  requiresAuth?: boolean
}

export function RouteGuard({ children, allowedRoles, requiresAuth = true }: RouteGuardProps) {
  const { user, isAuthenticated, isLoading } = useAuth()
  const { navigate } = useRouter()

  console.log("RouteGuard - isAuthenticated:", isAuthenticated, "user:", user, "allowedRoles:", allowedRoles)

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // Check authentication
  if (requiresAuth && !isAuthenticated) {
    console.log("Not authenticated, redirecting to login")
    navigate("/login", true)
    return null
  }

  // Check role-based access
  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    console.log("Access denied - user role:", user.role, "allowed roles:", allowedRoles)
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-4">
            You don&apos;t have permission to access this page.
          </p>
          <p className="text-sm text-gray-500 mb-4">
            Your role: {user.role} | Required: {allowedRoles.join(", ")}
          </p>
          <button
            onClick={() => navigate("/login")}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Back to Login
          </button>
        </div>
      </div>
    )
  }

  console.log("Access granted!")
  return <>{children}</>
}
