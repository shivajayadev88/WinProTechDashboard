import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,          // Send session cookie on every request
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 15000,
})

// Response interceptor — normalise errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with a non-2xx status — pass through
      return Promise.reject(error)
    }
    if (error.request) {
      // Request made but no response received (server down / network issue)
      const networkError = new Error(
        'Unable to connect to the server. Please check your connection or try again later.'
      )
      networkError.isNetworkError = true
      return Promise.reject(networkError)
    }
    // Request setup error
    return Promise.reject(error)
  }
)

export default api
