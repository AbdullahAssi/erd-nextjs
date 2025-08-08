import { User } from "./types"

const TOKEN_KEY = "etd_auth_token"
const USER_KEY = "etd_user_data"

export const authService = {
  async login(email: string, password: string): Promise<User> {
    try {
      console.log("Attempting to authenticate with backend...")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      console.log("Backend response status:", response.status)

      if (!response.ok) {
        console.log("Backend authentication failed, using mock response for testing")
        // Mock response for testing when backend is not available
        return this.getMockUser(email, password)
      }

      const data = await response.json()
      console.log("Backend user data:", data)
      
      const user: User = {
        id: data.id,
        email: data.email,
        name: data.name,
        role: data.role,
        token: data.token,
      }

      // Store user data and token
      localStorage.setItem(TOKEN_KEY, user.token)
      localStorage.setItem(USER_KEY, JSON.stringify(user))

      return user
    } catch (error) {
      console.error("Auth error:", error)
      console.log("Using mock response due to backend error")
      
      // Mock response for testing when backend is not available
      return this.getMockUser(email, password)
    }
  },

  getMockUser(email: string, password: string): User {
    if (password !== "password") {
      throw new Error("Invalid credentials")
    }

    let user: User

    switch (email) {
      case "admin@test.com":
        user = {
          id: "1",
          email: "admin@test.com",
          name: "Admin User",
          role: "ADMIN",
          token: "mock-token-admin",
        }
        break
      case "agency@test.com":
        user = {
          id: "2",
          email: "agency@test.com",
          name: "Agency User",
          role: "AGENCY",
          token: "mock-token-agency",
        }
        break
      case "ministry@test.com":
        user = {
          id: "3",
          email: "ministry@test.com",
          name: "Ministry User",
          role: "MINISTRY",
          token: "mock-token-ministry",
        }
        break
      case "hq@test.com":
        user = {
          id: "4",
          email: "hq@test.com",
          name: "HQ User",
          role: "MISSION_OPERATOR",
          token: "mock-token-hq",
        }
        break
      default:
        throw new Error("Invalid credentials")
    }

    // Store user data and token
    localStorage.setItem(TOKEN_KEY, user.token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))

    return user
  },

  logout(): void {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  },

  getCurrentUser(): User | null {
    try {
      const userData = localStorage.getItem(USER_KEY)
      const token = localStorage.getItem(TOKEN_KEY)
      
      console.log("Getting current user - userData:", userData, "token:", token)
      
      if (userData && token) {
        const user = JSON.parse(userData) as User
        console.log("Parsed user:", user)
        return user
      }
      
      return null
    } catch (error) {
      console.error("Error getting current user:", error)
      return null
    }
  },

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY)
  },

  isAuthenticated(): boolean {
    return !!this.getCurrentUser()
  },
}
