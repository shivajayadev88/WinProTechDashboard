import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import LoadingSpinner from './LoadingSpinner.jsx'

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="page-loader" aria-label="Checking authentication…">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return user ? children : <Navigate to="/login" replace />
}
