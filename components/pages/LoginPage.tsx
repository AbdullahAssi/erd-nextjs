"use client"

import { Suspense } from "react"
import { LoginForm } from "@/components/auth/LoginForm"

export function LoginPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginForm />
    </Suspense>
  )
}
