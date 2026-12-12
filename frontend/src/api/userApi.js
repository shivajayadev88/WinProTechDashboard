import axios from 'axios'

/**
 * Dedicated axios instance for the Account Processing backend (port 8081).
 * All requests include the session cookie via withCredentials.
 */
const accountApi = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  timeout: 15000,
})

accountApi.interceptors.response.use(
  (res) => res,
  (err) => {
    if (!err.response && err.request) {
      const e = new Error('Unable to reach the server. Please ensure the backend is running.')
      e.isNetworkError = true
      return Promise.reject(e)
    }
    return Promise.reject(err)
  }
)

// ── Users ─────────────────────────────────────────────────────────────────────

export const getUsersApi = (params = {}) =>
  accountApi.get('/users', { params })           // ?status=&client=&role=

export const getUserByIdApi = (id) =>
  accountApi.get(`/users/${id}`)

export const createUserApi = (data) =>
  accountApi.post('/users', data)

export const updateUserApi = (id, data) =>
  accountApi.put(`/users/${id}`, data)

export const updateUserStatusApi = (id, userStatus) =>
  accountApi.patch(`/users/${id}/status`, { userStatus })

export const deleteUserApi = (id) =>
  accountApi.delete(`/users/${id}`)

// ── Clients & Trading Companies ───────────────────────────────────────────────

export const getClientsApi = () =>
  accountApi.get('/clients')

export const getTradingCompaniesApi = (clientName) =>
  accountApi.get(`/clients/${encodeURIComponent(clientName)}/trading-companies`)

// ── Roles ─────────────────────────────────────────────────────────────────────

export const getRolesApi = () =>
  accountApi.get('/roles')
