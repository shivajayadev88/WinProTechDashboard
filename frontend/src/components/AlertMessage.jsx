import React from 'react'
import './AlertMessage.css'

/**
 * AlertMessage — displays success, error, warning, or info banners.
 * @param {string} type    - 'error' | 'success' | 'warning' | 'info'
 * @param {string} message - Text to display
 */
export default function AlertMessage({ type = 'error', message }) {
  if (!message) return null

  const icons = {
    error:   '✕',
    success: '✓',
    warning: '⚠',
    info:    'ℹ',
  }

  return (
    <div className={`alert alert--${type}`} role="alert" aria-live="assertive">
      <span className="alert__icon" aria-hidden="true">{icons[type]}</span>
      <span className="alert__text">{message}</span>
    </div>
  )
}
