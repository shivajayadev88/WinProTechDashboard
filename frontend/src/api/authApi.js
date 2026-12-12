import api from './axiosInstance'

/**
 * Login with email + password.
 * Backend accepts { email, password } and returns { success, data: UserResponse }.
 */
export const loginApi = (email, password) =>
  api.post('/auth/login', { email, password })

export const resetPasswordApi = (email, currentPassword, newPassword, confirmPassword) =>
  api.post('/auth/reset-password', { email, currentPassword, newPassword, confirmPassword })

export const logoutApi = () =>
  api.post('/auth/logout')

export const getMeApi = () =>
  api.get('/auth/me')

export const healthApi = () =>
  api.get('/auth/health')
