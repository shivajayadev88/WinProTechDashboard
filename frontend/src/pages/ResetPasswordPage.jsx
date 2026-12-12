import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { resetPasswordApi } from '../api/authApi.js'
import InputField from '../components/InputField.jsx'
import Button from '../components/Button.jsx'
import AlertMessage from '../components/AlertMessage.jsx'
import { EyeIcon, LoginIllustration, WinProTechLogo } from './LoginPage.jsx'
import './LoginPage.css'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [visible, setVisible] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [success, setSuccess] = useState(false)

  function validate() {
    const errors = {}
    if (!email.trim()) errors.email = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Please enter a valid email address.'
    if (!currentPassword) errors.currentPassword = 'Current password is required.'
    if (!newPassword) errors.newPassword = 'New password is required.'
    else if (newPassword.length < 4 || newPassword.length > 128) errors.newPassword = 'Password must be between 4 and 128 characters.'
    if (!confirmPassword) errors.confirmPassword = 'Please confirm your new password.'
    else if (newPassword !== confirmPassword) errors.confirmPassword = 'New Password and Confirm Password do not match.'
    if (newPassword && currentPassword && newPassword === currentPassword) errors.newPassword = 'New Password must be different from the current password.'
    return errors
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    const errors = validate()
    setFieldErrors(errors)
    if (Object.keys(errors).length) return

    setLoading(true)
    try {
      await resetPasswordApi(email.trim().toLowerCase(), currentPassword, newPassword, confirmPassword)
      setSuccess(true)
    } catch (err) {
      setError(err.response?.data?.message || (err.isNetworkError
        ? 'Unable to connect to the server. Please check your connection or try again later.'
        : 'An unexpected error occurred. Please try again later.'))
    } finally {
      setLoading(false)
    }
  }

  function passwordField(id, label, value, onChange, autoComplete) {
    return <InputField
      id={id}
      label={label}
      type={visible[id] ? 'text' : 'password'}
      value={value}
      onChange={event => onChange(event.target.value)}
      placeholder={`Enter ${label.toLowerCase()}`}
      error={fieldErrors[id]}
      disabled={loading}
      autoComplete={autoComplete}
      required
      suffix={<button
        type="button"
        className="password-toggle"
        onClick={() => setVisible(current => ({ ...current, [id]: !current[id] }))}
        aria-label={visible[id] ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
        disabled={loading}
      ><EyeIcon visible={visible[id]} /></button>}
    />
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <LoginIllustration />
        <div className="login-panel__form">
          <div className="login-panel__logo-mobile"><WinProTechLogo /></div>
          <div className="login-form-header">
            <h1 className="login-form-header__title">Reset Password</h1>
            <p className="login-form-header__subtitle">Verify your account and choose a new password</p>
          </div>

          {success ? (
            <div className="reset-password__result" role="status">
              <AlertMessage type="success" message="Your password has been reset successfully. Please login using your new password." />
              <Button type="button" variant="primary" fullWidth onClick={() => navigate('/login', { replace: true })}>
                BACK TO LOGIN
              </Button>
            </div>
          ) : (
            <form className="login-form" onSubmit={handleSubmit} noValidate aria-label="Reset password form">
              <InputField
                id="email"
                label="Email ID"
                type="email"
                value={email}
                onChange={event => setEmail(event.target.value)}
                placeholder="Enter your email address"
                error={fieldErrors.email}
                disabled={loading}
                autoComplete="email"
                required
              />
              {passwordField('currentPassword', 'Current Password', currentPassword, setCurrentPassword, 'current-password')}
              {passwordField('newPassword', 'New Password', newPassword, setNewPassword, 'new-password')}
              {passwordField('confirmPassword', 'Confirm New Password', confirmPassword, setConfirmPassword, 'new-password')}
              {error && <AlertMessage type="error" message={error} />}
              <Button type="submit" variant="primary" fullWidth loading={loading} disabled={loading}>
                SUBMIT
              </Button>
              <div className="reset-password__back"><Link className="auth-link" to="/login">Back to Login</Link></div>
            </form>
          )}

          <p className="login-panel__footer">&copy; {new Date().getFullYear()} WinProTech. All rights reserved.</p>
        </div>
      </div>
    </div>
  )
}
