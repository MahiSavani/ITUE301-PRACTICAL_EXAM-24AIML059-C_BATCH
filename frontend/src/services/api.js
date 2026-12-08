import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const savedSession = window.localStorage.getItem('swiftparcel.session')

  if (savedSession) {
    try {
      const { token } = JSON.parse(savedSession)
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch {
      window.localStorage.removeItem('swiftparcel.session')
    }
  }

  return config
})

export function getApiErrorMessage(error) {
  if (error.response?.data?.message) {
    return error.response.data.message
  }
  if (error.request) {
    return 'Unable to reach SwiftParcel right now. Check that the backend is running and try again.'
  }
  return error.message || 'Something went wrong. Please try again.'
}

export default api
