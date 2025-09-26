import axios from 'axios'
import { store } from '../store/store'
import { logout, loginSuccess } from '../store/authSlice'
import toast from 'react-hot-toast'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds timeout
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    config.metadata = { startTime: new Date() }
    const token = store.getState().auth.token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    const endTime = new Date()
    const duration = endTime - response.config.metadata.startTime
    if (duration > 3000) {
      console.warn(`Slow API call: ${response.config.url} took ${duration}ms`)
    }
    return response
  },
  async (error) => {
    const originalRequest = error.config

    // Handle 401 errors
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshToken = store.getState().auth.refreshToken
        if (!refreshToken) {
          throw new Error('No refresh token available')
        }

        const response = await axios.post(`${API_URL}/auth/refresh-token`, {
          refreshToken,
        })

        const { token, refreshToken: newRefreshToken } = response.data
        
        // Update store with new tokens
        const currentUser = store.getState().auth.user
        store.dispatch(loginSuccess({
          user: currentUser,
          token,
          refreshToken: newRefreshToken,
        }))

        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${token}`
        return api(originalRequest)
      } catch (refreshError) {
        store.dispatch(logout())
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }

    // Handle other errors
    if (error.response?.data?.message) {
      // Don't show toast for validation errors (400) - let the form handle it
      if (error.response.status >= 500) {
        toast.error(error.response.data.message)
      }
    } else if (error.code === 'ECONNABORTED') {
      toast.error('Request timeout - please try again')
    } else if (!error.response) {
      toast.error('Network error - please check your connection')
    }

    return Promise.reject(error)
  }
)

export default api