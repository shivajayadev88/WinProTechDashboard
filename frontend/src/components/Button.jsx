import React from 'react'
import LoadingSpinner from './LoadingSpinner.jsx'
import './Button.css'

/**
 * Reusable Button component
 * @param {string}  variant   - 'primary' | 'secondary' | 'ghost'
 * @param {boolean} loading   - Shows spinner and disables button
 * @param {string}  type      - HTML button type
 * @param {boolean} fullWidth - Stretches to container width
 */
export default function Button({
  children,
  variant = 'primary',
  loading = false,
  disabled = false,
  type = 'button',
  fullWidth = false,
  onClick,
  className = '',
  ...rest
}) {
  const isDisabled = disabled || loading

  return (
    <button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      className={[
        'btn',
        `btn--${variant}`,
        fullWidth ? 'btn--full' : '',
        loading ? 'btn--loading' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      aria-busy={loading}
      {...rest}
    >
      {loading ? (
        <>
          <LoadingSpinner size="sm" />
          <span>Please wait…</span>
        </>
      ) : (
        children
      )}
    </button>
  )
}
