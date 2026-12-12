import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import LoadingSpinner from './LoadingSpinner.jsx'

/**
 * AdminRoute — wraps pages that are accessible only to users with role "Admin".
 * Non-authenticated users → redirect to /login.
 * Authenticated non-admin users → redirect to /dashboard.
 */
export default function AdminRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="page-loader" aria-label="Checking authentication…">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  const normalizedRole = user.role?.trim().toLowerCase()
  if (normalizedRole !== 'admin' && normalizedRole !== 'level 25 - admin') {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
