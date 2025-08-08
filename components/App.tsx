"use client"

import { Router } from "@/lib/routing/router"
import { RouteConfig } from "@/lib/routing/types"
import { HomePage } from "./pages/HomePage"
import { LoginPage } from "./pages/LoginPage"
import { AgencyDashboard } from "./dashboards/AgencyDashboard"
import  AdminDashboardPage  from "../app/admin/page"
import { FMDashboard } from "./dashboards/FMDashboard"
import { HQDashboard } from "./dashboards/HQDashboard"
import { NewApplicationPage } from "./pages/NewApplicationPage"

// Define all routes - simplified as suggested
const routes: RouteConfig[] = [
  {
    path: "/",
    component: HomePage,
    exact: true,
  },
  {
    path: "/login",
    component: LoginPage,
    requiresAuth: false,
    exact: true,
  },
  {
    path: "/dashboard/admin",
    component: AdminDashboardPage,
    requiresAuth: true,
    allowedRoles: ["ADMIN"],
    exact: true,
  },
  {
    path: "/dashboard/agency",
    component: AgencyDashboard,
    requiresAuth: true,
    allowedRoles: ["AGENCY"],
    exact: true,
  },
  {
    path: "/dashboard/fm",
    component: FMDashboard,
    requiresAuth: true,
    allowedRoles: ["MINISTRY"],
    exact: true,
  },
  {
    path: "/dashboard/hq",
    component: HQDashboard,
    requiresAuth: true,
    allowedRoles: ["MISSION_OPERATOR"],
    exact: true,
  },
  {
    path: "/applications/new",
    component: NewApplicationPage,
    requiresAuth: true,
    exact: true,
  },
]

export function App() {
  return <Router routes={routes}>{null}</Router>
}
