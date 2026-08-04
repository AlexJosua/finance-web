import axios from 'axios'
import type { ApiErrorBody } from '../types'

const TOKEN_KEY = 'finance_token'

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setStoredToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearStoredToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
const baseURL = String(rawBaseUrl).trim().replace(/\/$/, '')

export const http = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
    // Required for ngrok free tunnels so the browser gets API JSON, not the warning page.
    'ngrok-skip-browser-warning': 'true',
  },
})

http.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only treat real 401 responses as auth failure (not network/CORS errors).
    if (error.response?.status === 401) {
      clearStoredToken()
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.assign('/login')
      }
    }
    return Promise.reject(error)
  },
)

export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (!axios.isAxiosError(error)) {
    return fallback
  }

  const data = error.response?.data as ApiErrorBody | string | undefined

  if (typeof data === 'string' && data.trim()) {
    return data
  }

  if (data && typeof data === 'object') {
    if (data.errors) {
      const first = Object.values(data.errors)[0]
      if (first) return first
    }
    if (data.message) return data.message
  }

  return error.message || fallback
}
