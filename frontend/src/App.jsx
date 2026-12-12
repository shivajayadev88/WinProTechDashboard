import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider }    from './context/AuthContext.jsx'
import ProtectedRoute      from './components/ProtectedRoute.jsx'
import AdminRoute          from './components/AdminRoute.jsx'
import LoginPage           from './pages/LoginPage.jsx'
import ResetPasswordPage   from './pages/ResetPasswordPage.jsx'
import DashboardPage       from './pages/DashboardPage.jsx'
import InvoiceTaggingPage  from './pages/InvoiceTaggingPage.jsx'
import CreateUserPage      from './pages/settings/CreateUserPage.jsx'
import ViewUsersPage       from './pages/settings/ViewUsersPage.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* ── Public ── */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* ── Protected (any authenticated user) ── */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          {/* ── Placeholder routes for future modules ── */}
          <Route path="/invoice-tagging"     element={<ProtectedRoute><InvoiceTaggingPage /></ProtectedRoute>} />
          <Route path="/approval-validation" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/supplier-validation" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/posting-twinfield"   element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/reports/aged"        element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/reports/bacs"        element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />

          {/* ── Admin-only ── */}
          <Route
            path="/settings/create-user"
            element={
              <AdminRoute>
                <CreateUserPage />
              </AdminRoute>
            }
          />
          <Route
            path="/settings/users"
            element={
              <AdminRoute>
                <ViewUsersPage />
              </AdminRoute>
            }
          />

          {/* ── Legacy /users route → redirect to /settings/users ── */}
          <Route path="/users" element={<Navigate to="/settings/users" replace />} />

          {/* ── Default redirects ── */}
          <Route path="/"  element={<Navigate to="/login"     replace />} />
          <Route path="*"  element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
