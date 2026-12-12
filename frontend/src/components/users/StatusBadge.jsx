import React from 'react'
import './StatusBadge.css'

/**
 * Coloured pill badge for user_status values: Active | Inactive | On-Hold
 */
export default function StatusBadge({ status }) {
  const map = {
    Active:   'active',
    Inactive: 'inactive',
    'On-Hold':'onhold',
  }
  const cls = map[status] || 'inactive'
  return (
    <span className={`status-badge status-badge--${cls}`} aria-label={`Status: ${status}`}>
      <span className="status-badge__dot" aria-hidden="true" />
      {status}
    </span>
  )
}
