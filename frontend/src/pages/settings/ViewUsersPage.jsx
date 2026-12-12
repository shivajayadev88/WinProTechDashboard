import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import AppLayout from '../../components/AppLayout.jsx'
import Button from '../../components/Button.jsx'
import AlertMessage from '../../components/AlertMessage.jsx'
import LoadingSpinner from '../../components/LoadingSpinner.jsx'
import StatusBadge from '../../components/users/StatusBadge.jsx'
import UserFormModal from '../../components/users/UserFormModal.jsx'
import StatusChangeModal from '../../components/users/StatusChangeModal.jsx'
import {
  getUsersApi,
  deleteUserApi,
  getRolesApi,
} from '../../api/userApi.js'
import './ViewUsersPage.css'

const STATUS_FILTERS = ['All', 'Active', 'Inactive']

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  )
}

export default function ViewUsersPage() {
  const navigate = useNavigate()

  // Data
  const [users,         setUsers]         = useState([])
  const [roleOptions,   setRoleOptions]   = useState([])
  const [loading,       setLoading]       = useState(true)
  const [error,         setError]         = useState('')
  const [success,       setSuccess]       = useState('')

  // Filters
  const [filterStatus, setFilterStatus] = useState('All')
  const [filterRole,   setFilterRole]   = useState('')
  const [search,       setSearch]       = useState('')

  // Modals
  const [editTarget,         setEditTarget]         = useState(null)
  const [statusChangeTarget, setStatusChangeTarget] = useState(null)
  const [deleteTarget,       setDeleteTarget]       = useState(null)
  const [deleting,           setDeleting]           = useState(false)

  // Load users + lookup data
  const fetchAll = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (filterStatus !== 'All') params.status = filterStatus
      if (filterRole)             params.role   = filterRole

      const [usersRes, rolesRes] = await Promise.all([
        getUsersApi(params),
        getRolesApi(),
      ])
      setUsers(usersRes.data.data || [])
      setRoleOptions(rolesRes.data.data || [])
    } catch (err) {
      if (err.response?.status === 403) {
        setError('Access denied. Only Admin users can view the user list.')
      } else if (err.isNetworkError) {
        setError('Cannot reach the server. Please ensure the backend is running on port 8081.')
      } else {
        setError(err.response?.data?.message || 'Failed to load users. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }, [filterStatus, filterRole])

  useEffect(() => { fetchAll() }, [fetchAll])

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteUserApi(deleteTarget.userId)
      setDeleteTarget(null)
      fetchAll()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete user.')
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  // Client-side search
  const displayed = users.filter(u => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      u.username?.toLowerCase().includes(q)       ||
      u.email?.toLowerCase().includes(q)          ||
      u.clientName?.toLowerCase().includes(q)     ||
      u.tradingCompany?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
    )
  })

  const hasFilters = filterStatus !== 'All' || filterRole || search

  return (
    <AppLayout>
      <div className="vu-page">

        {/* Page header */}
        <div className="vu-page__header">
          <div>
            <button className="vu-page__back" onClick={() => navigate('/dashboard')} aria-label="Back">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
              Dashboard
            </button>
            <h1 className="vu-page__title">View All Users</h1>
            <p className="vu-page__subtitle">
              {loading ? 'Loading…' : `${displayed.length} of ${users.length} user${users.length !== 1 ? 's' : ''}`}
            </p>
          </div>
        </div>

        {/* Error */}
        {error && <AlertMessage type="error" message={error} />}
        {success && <AlertMessage type="success" message={success} />}

        {/* Filters */}
        <div className="vu-filters">
          <div className="vu-search">
            <span className="vu-search__icon"><SearchIcon /></span>
            <input
              type="search"
              className="vu-search__input"
              placeholder="Search username, email, client, role…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              aria-label="Search users"
            />
          </div>

          <div className="vu-filters__row">
            {/* Status pills */}
            <div className="vu-status-pills" role="group" aria-label="Filter by status">
              {STATUS_FILTERS.map(s => (
                <button
                  key={s}
                  className={`vu-status-pill ${filterStatus === s ? 'vu-status-pill--active' : ''}`}
                  onClick={() => setFilterStatus(s)}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Role dropdown */}
            <select
              className="vu-filter-select"
              value={filterRole}
              onChange={e => setFilterRole(e.target.value)}
              aria-label="Filter by role"
            >
              <option value="">All Roles</option>
              {roleOptions.map(r => (
                <option key={r.id} value={r.roles}>{r.roles}</option>
              ))}
            </select>

            {hasFilters && (
              <button
                className="vu-clear-btn"
                onClick={() => { setFilterStatus('All'); setFilterRole(''); setSearch('') }}
              >
                ✕ Clear
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="vu-loader">
            <LoadingSpinner size="lg" />
            <p>Loading users…</p>
          </div>
        ) : displayed.length === 0 ? (
          <div className="vu-empty">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#a0aec0" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            <p>{users.length === 0 ? 'No users found.' : 'No users match the current filters.'}</p>
          </div>
        ) : (
          <div className="vu-table-wrap">
            <table className="vu-table" aria-label="All users">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Username</th>
                  <th scope="col">Email</th>
                  <th scope="col">Role</th>
                  <th scope="col">Status</th>
                  <th scope="col">Created</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayed.map(u => (
                  <tr key={u.userId}>
                    <td className="vu-table__id">{u.userId}</td>
                    <td>
                      <div className="vu-table__user-cell">
                        <div className="vu-table__avatar">
                          {u.username.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="vu-table__username">{u.username}</span>
                      </div>
                    </td>
                    <td className="vu-table__email">{u.email}</td>
                    <td>
                      <span className="vu-role-badge">{u.role}</span>
                    </td>
                    <td><StatusBadge status={u.userStatus} /></td>
                    <td className="vu-table__date">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-GB') : '—'}
                    </td>
                    <td>
                      <div className="vu-table__actions">
                        <button
                          className="vu-action vu-action--edit"
                          onClick={() => { setSuccess(''); setEditTarget(u) }}
                          title="Edit"
                          aria-label={`Edit ${u.username}`}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                        <button
                          className="vu-action vu-action--status"
                          onClick={() => setStatusChangeTarget(u)}
                          title="Change status"
                          aria-label={`Change status for ${u.username}`}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
                        </button>
                        <button
                          className="vu-action vu-action--delete"
                          onClick={() => setDeleteTarget(u)}
                          title="Delete"
                          aria-label={`Delete ${u.username}`}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Modals ── */}
      {editTarget && (
        <UserFormModal
          key={editTarget.userId}
          mode="edit"
          user={editTarget}
          fetchLatestUser
          onSuccess={() => { setEditTarget(null); setSuccess('User details updated successfully.'); fetchAll() }}
          onClose={() => setEditTarget(null)}
        />
      )}
      {statusChangeTarget && (
        <StatusChangeModal
          user={statusChangeTarget}
          onSuccess={() => { setStatusChangeTarget(null); fetchAll() }}
          onClose={() => setStatusChangeTarget(null)}
        />
      )}
      {deleteTarget && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Confirm delete">
          <div className="vu-confirm">
            <h3 className="vu-confirm__title">Delete User</h3>
            <p className="vu-confirm__body">
              Delete <strong>{deleteTarget.username}</strong>? This action cannot be undone.
            </p>
            <div className="vu-confirm__actions">
              <Button variant="secondary" onClick={() => setDeleteTarget(null)} disabled={deleting}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={confirmDelete}
                loading={deleting}
                style={{ background: '#e53e3e', borderColor: '#e53e3e' }}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
