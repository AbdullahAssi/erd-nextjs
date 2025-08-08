"use client"

import { useState, useEffect, useCallback } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useAuth } from "@/lib/auth/context"
import { useRouter } from "@/lib/routing/router"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { showNotification } from "@/lib/utils/notifications"

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
})

type LoginFormData = z.infer<typeof loginSchema>

export function LoginForm() {
  const [isLoading, setIsLoading] = useState(false)
  const { login, error, clearError, user, isAuthenticated } = useAuth()
  const { navigate } = useRouter()

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  const navigateToRoleDashboard = useCallback((role: string) => {
    switch (role) {
      case "ADMIN":
        navigate("/dashboard/admin")
        break
      case "AGENCY":
        navigate("/dashboard/agency")
        break
      case "MINISTRY":
        navigate("/dashboard/fm")
        break
      case "MISSION_OPERATOR":
        navigate("/dashboard/hq")
        break
      default:
        navigate("/dashboard/admin")
    }
  }, [navigate])

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      navigateToRoleDashboard(user.role)
    }
  }, [isAuthenticated, user, navigateToRoleDashboard])

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true)
    clearError()
    
    try {
      await login(data.email, data.password)
      showNotification.success("Login successful")
      // Navigation will be handled by the useEffect above
    } catch (err) {
      // Error is handled by the auth context
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">
            Emergency Travel Document
          </CardTitle>
          <CardDescription className="text-center">
            Sign in to your account to continue
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                {...form.register("email")}
                className={form.formState.errors.email ? "border-red-500" : ""}
              />
              {form.formState.errors.email && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                {...form.register("password")}
                className={form.formState.errors.password ? "border-red-500" : ""}
              />
              {form.formState.errors.password && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </Button>
          </form>
          
          {/* Test credentials info */}
          <div className="mt-6 pt-6 border-t">
            <p className="text-sm text-gray-600 mb-3 text-center font-semibold">Test Credentials:</p>
            <div className="space-y-2 text-xs text-gray-500">
              <p><strong>Admin:</strong> admin@test.com / password</p>
              <p><strong>Agency:</strong> agency@test.com / password</p>
              <p><strong>Ministry:</strong> ministry@test.com / password</p>
              <p><strong>HQ:</strong> hq@test.com / password</p>
            </div>
          </div>

        </CardContent>
      </Card>
    </div>
  )
}
