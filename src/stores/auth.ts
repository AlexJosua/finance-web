import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import * as authApi from '../api/auth'
import * as usersApi from '../api/users'
import { clearStoredToken, getStoredToken, setStoredToken } from '../api/http'
import type { LoginRequest, RegisterRequest, UserResponse } from '../types'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(getStoredToken())
  const user = ref<UserResponse | null>(null)
  const loading = ref(false)

  const isAuthenticated = computed(() => Boolean(token.value))

  function setSession(newToken: string, profile?: Partial<UserResponse>) {
    token.value = newToken
    setStoredToken(newToken)
    if (profile?.id && profile.name && profile.email) {
      user.value = {
        id: profile.id,
        name: profile.name,
        email: profile.email,
        createdAt: profile.createdAt ?? '',
      }
    }
  }

  async function login(payload: LoginRequest) {
    loading.value = true
    try {
      const response = await authApi.login(payload)
      setSession(response.token, {
        id: response.id,
        name: response.name,
        email: response.email,
      })
      return response
    } finally {
      loading.value = false
    }
  }

  async function register(payload: RegisterRequest) {
    loading.value = true
    try {
      return await authApi.register(payload)
    } finally {
      loading.value = false
    }
  }

  async function fetchProfile() {
    if (!token.value) return null
    const profile = await usersApi.getMe()
    user.value = profile
    return profile
  }

  function logout() {
    token.value = null
    user.value = null
    clearStoredToken()
  }

  return {
    token,
    user,
    loading,
    isAuthenticated,
    login,
    register,
    fetchProfile,
    logout,
  }
})
