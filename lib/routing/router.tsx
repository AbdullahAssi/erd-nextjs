"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from "react"
import { RouterContextValue, RouteConfig, RouteMatch } from "./types"
import { RouteGuard } from "./RouteGuard"

const RouterContext = createContext<RouterContextValue | undefined>(undefined)

export function Router({ 
  children, 
  routes 
}: { 
  children: React.ReactNode
  routes: RouteConfig[]
}) {
  const [currentPath, setCurrentPath] = useState("/")
  const [query, setQuery] = useState<Record<string, string>>({})

  // Initialize with current browser path
  useEffect(() => {
    const path = window.location.pathname
    const search = window.location.search
    setCurrentPath(path)
    
    // Parse query parameters
    const params = new URLSearchParams(search)
    const queryObj: Record<string, string> = {}
    params.forEach((value, key) => {
      queryObj[key] = value
    })
    setQuery(queryObj)
  }, [])

  // Handle browser back/forward
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname)
      
      const search = window.location.search
      const params = new URLSearchParams(search)
      const queryObj: Record<string, string> = {}
      params.forEach((value, key) => {
        queryObj[key] = value
      })
      setQuery(queryObj)
    }

    window.addEventListener("popstate", handlePopState)
    return () => window.removeEventListener("popstate", handlePopState)
  }, [])

  const navigate = useCallback((path: string, replace = false) => {
    if (replace) {
      window.history.replaceState({}, "", path)
    } else {
      window.history.pushState({}, "", path)
    }
    setCurrentPath(path)
    
    // Parse query parameters from new path
    const [pathname, search = ""] = path.split("?")
    const params = new URLSearchParams(search)
    const queryObj: Record<string, string> = {}
    params.forEach((value, key) => {
      queryObj[key] = value
    })
    setQuery(queryObj)
  }, [])

  const goBack = useCallback(() => {
    window.history.back()
  }, [])

  const value: RouterContextValue = {
    currentPath,
    navigate,
    goBack,
    query,
  }

  return (
    <RouterContext.Provider value={value}>
      <RouteRenderer routes={routes} currentPath={currentPath} />
    </RouterContext.Provider>
  )
}

function RouteRenderer({ routes, currentPath }: { routes: RouteConfig[], currentPath: string }) {
  // Find matching route
  const matchedRoute = findMatchingRoute(routes, currentPath)
  
  console.log("RouteRenderer - currentPath:", currentPath, "matchedRoute:", matchedRoute)
  
  if (!matchedRoute) {
    console.log("No route matched for path:", currentPath)
    console.log("Available routes:", routes.map(r => r.path))
    return <div>404 - Page not found</div>
  }

  const { route, params } = matchedRoute
  const Component = route.component
  
  console.log("Rendering component for route:", route.path, "component:", Component)

  // Wrap with RouteGuard if auth is required
  if (route.requiresAuth !== false) {
    return (
      <RouteGuard allowedRoles={route.allowedRoles} requiresAuth={route.requiresAuth}>
        <Component params={params} />
      </RouteGuard>
    )
  }

  return <Component params={params} />
}

function findMatchingRoute(routes: RouteConfig[], path: string): RouteMatch | null {
  console.log("Finding route for path:", path, "in routes:", routes.map(r => ({ path: r.path, exact: r.exact })))
  
  for (const route of routes) {
    const match = matchPath(route.path, path, route.exact)
    console.log("Checking route:", route.path, "exact:", route.exact, "match:", match)
    if (match) {
      console.log("Found matching route:", route.path)
      return { route, params: match.params }
    }
  }
  console.log("No matching route found!")
  return null
}

function matchPath(routePath: string, currentPath: string, exact = false): { params: Record<string, string> } | null {
  // Remove query parameters from current path
  const cleanPath = currentPath.split("?")[0]
  
  console.log("Matching:", routePath, "against", cleanPath, "exact:", exact)
  
  // Handle exact matches first
  if (exact) {
    if (routePath === cleanPath) {
      return { params: {} }
    }
    return null
  }

  // Handle dynamic segments for non-exact matches
  const routeSegments = routePath.split("/").filter(Boolean)
  const pathSegments = cleanPath.split("/").filter(Boolean)

  // For non-exact matches, route can be shorter than path (prefix matching)
  if (routeSegments.length > pathSegments.length) {
    return null
  }

  const params: Record<string, string> = {}

  for (let i = 0; i < routeSegments.length; i++) {
    const routeSegment = routeSegments[i]
    const pathSegment = pathSegments[i]

    if (routeSegment.startsWith(":")) {
      // Dynamic segment
      const paramName = routeSegment.slice(1)
      params[paramName] = pathSegment
    } else if (routeSegment !== pathSegment) {
      return null
    }
  }

  return { params }
}

export function useRouter() {
  const context = useContext(RouterContext)
  if (context === undefined) {
    throw new Error("useRouter must be used within a Router")
  }
  return context
}
