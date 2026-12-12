import React, { useState } from 'react'
import Button from '../Button.jsx'
import AlertMessage from '../AlertMessage.jsx'
import SelectField from './SelectField.jsx'
import { updateUserStatusApi } from '../../api/userApi.js'
import './StatusChangeModal.css'

const STATUS_OPTIONS = [
  { value: 'Active',   label: '● Active'   },
  { value: 'Inactive', label: '● Inactive' },
]

/**
 * Lightweight modal to change a user's status (Active / Inactive).
 */
export default function StatusChangeModal({ user, onSuccess, onClose }) {
  const [status,  setStatus]  = useState(user.userStatus)
  const [saving,  setSaving]  = useState(false)
  const [error,   setError]   = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (status === user.userStatus) { onClose(); return }
    setSaving(true)
    setError('')
    try {
      await updateUserStatusApi(user.userId, status)
      onSuccess()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Change User Status">
      <div className="status-modal">
        <div className="status-modal__header">
          <h3>Change Status — {user.username}</h3>
          <button className="modal-card__close" onClick={onClose} aria-label="Close" type="button">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="status-modal__body">
          {error && <AlertMessage type="error" message={error} />}

          <p className="status-modal__current">
            Current status: <strong>{user.userStatus}</strong>
          </p>

          <SelectField
            id="sc-status"
            label="New Status"
            value={status}
            onChange={e => setStatus(e.target.value)}
            options={STATUS_OPTIONS}
            required
            disabled={saving}
          />

          <div className="status-modal__actions">
            <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
            <Button type="submit" variant="primary" loading={saving}>Update Status</Button>
          </div>
        </form>
      </div>
    </div>
  )
}
