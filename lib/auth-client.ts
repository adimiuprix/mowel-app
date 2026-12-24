/**
 * Better Auth Client
 * https://better-auth.com/docs/installation
 */
import { createAuthClient } from "better-auth/react"

// Get base URL with fallback
const getBaseURL = () => {
  // Browser environment
  if (typeof window !== 'undefined') {
    return window.location.origin
  }
  // Server environment
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
}

export const authClient = createAuthClient({
  baseURL: getBaseURL(),
  fetchOptions: {
    onError(context) {
      console.error("Better Auth error:", {
        url: String(context.request.url),
        status: context.response?.status,
        statusText: context.response?.statusText,
        error: context.error?.message || context.error?.statusText || String(context.error),
        code: context.error?.code,
      });
    },
    onRequest(context) {
      console.log("Better Auth request:", {
        url: String(context.url),
        method: context.method || "GET",
      });
    },
    onResponse(context) {
      console.log("Better Auth response:", {
        status: context.response.status,
        statusText: context.response.statusText,
        url: String(context.request.url),
      });
    },
  },
})

export const { signIn, signUp, signOut, useSession } = authClient
