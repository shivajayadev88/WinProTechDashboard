import React from 'react'
import './LoadingSpinner.css'

/**
 * LoadingSpinner
 * @param {string} size  - 'sm' | 'md' | 'lg'
 * @param {string} color - CSS color value (default: currentColor)
 */
export default function LoadingSpinner({ size = 'md', color }) {
  return (
    <span
      className={`spinner spinner--${size}`}
      style={color ? { borderTopColor: color } : undefined}
      role="status"
      aria-label="Loading"
    />
  )
}
