export interface RouteConfig {
  path: string
  component: React.ComponentType<Record<string, unknown>>
  allowedRoles?: string[]
  requiresAuth?: boolean
  exact?: boolean
}

export interface RouterContextValue {
  currentPath: string
  navigate: (path: string, replace?: boolean) => void
  goBack: () => void
  query: Record<string, string>
}

export interface RouteMatch {
  route: RouteConfig
  params: Record<string, string>
}
