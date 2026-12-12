import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate }          from 'react-router-dom'
import { useAuth }              from '../../context/AuthContext.jsx'
import Button                   from '../../components/Button.jsx'
import AlertMessage             from '../../components/AlertMessage.jsx'
import LoadingSpinner           from '../../components/LoadingSpinner.jsx'
import StatusBadge              from '../../components/users/StatusBadge.jsx'
import UserFormModal            from '../../components/users/UserFormModal.jsx'
import StatusChangeModal        from '../../components/users/StatusChangeModal.jsx'
import {
  getUsersApi,
  deleteUserApi,
  getClientsApi,
  getRolesApi,
}                               from '../../api/userApi.js'
import './UserManagementPage.css'

// ── Winprotech Logo (shared) ──────────────────────────────────────────────────
function Logo() {
  return (
    <div className="ump-logo" aria-label="Winprotech">
      <svg className="ump-logo__icon" viewBox="0 0 200 180" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M90,18 C118,18 140,38 145,65 C132,52 115,45 90,48 C72,48 58,58 52,72 C48,55 58,18 90,18 Z" fill="#e8621a"/>
        <path d="M145,65 C155,88 148,115 130,130 C130,113 122,98 108,90 C95,82 80,82 68,88 C72,70 100,42 145,65 Z" fill="#e8621a"/>
        <path d="M130,130 C110,148 82,152 62,140 C78,132 88,118 88,102 C88,86 80,74 68,68 C52,76 46,108 62,140 C42,128 36,100 52,72 C58,58 72,48 90,48 C115,45 132,52 145,65 C148,115 110,148 130,130 Z" fill="#e8621a"/>
        <circle cx="90" cy="90" r="30" fill="#ffffff"/>
        <circle cx="90" cy="90" r="24" fill="#1a1208"/>
        <text x="80" y="97" fontFamily="Arial Black,Arial,sans-serif" fontSize="20" fontWeight="900" fill="#ffffff" letterSpacing="-1">W</text>
        <text x="93" y="97" fontFamily="Arial Black,Arial,sans-serif" fontSize="20" fontWeight="900" fill="#ffffff" letterSpacing="-1">T</text>
        <text x="152" y="100" fontFamily="Georgia,'Times New Roman',serif" fontSize="38" fontWeight="700" fontStyle="italic" fill="#c9521a" textAnchor="middle" letterSpacing="0.5">Winprotech</text>
        <text x="193" y="72" fontFamily="Arial,sans-serif" fontSize="11" fill="#aaaaaa">TM</text>
      </svg>
    </div>
  )
}

const STATUS_FILTERS = ['All', 'Active', 'Inactive', 'On-Hold']

export default function UserManagementPage() {
  const navigate         = useNavigate()
  const { user, logout } = useAuth()

  // ── Data state ──────────────────────────────────────────────────────────────
  const [users,         setUsers]         = useState([])
  const [clientOptions, setClientOptions] = useState([])
  const [roleOptions,   setRoleOptions]   = useState([])
  const [loading,       setLoading]       = useState(true)
  const [error,         setError]         = useState('')

  // ── Filter state ────────────────────────────────────────────────────────────
  const [filterStatus,  setFilterStatus]  = useState('All')
  const [filterClient,  setFilterClient]  = useState('')
  const [filterRole,    setFilterRole]    = useState('')
  const [search,        setSearch]        = useState('')

  // ── Modal state ─────────────────────────────────────────────────────────────
  const [showCreate,        setShowCreate]        = useState(false)
  const [editTarget,        setEditTarget]        = useState(null)   // user object
  const [statusChangeTarget,setStatusChangeTarget]= useState(null)   // user object
  const [deleteTarget,      setDeleteTarget]      = useState(null)   // user object
  const [deleting,          setDeleting]          = useState(false)

  // ── Sidebar ─────────────────────────────────────────────────────────────────
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loggingOut,  setLoggingOut]  = useState(false)

  // ── Load users + lookup data ─────────────────────────────────────────────────
  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (filterStatus !== 'All') params.status = filterStatus
      if (filterClient)           params.client = filterClient
      if (filterRole)             params.role   = filterRole

      const [usersRes, clientsRes, rolesRes] = await Promise.all([
        getUsersApi(params),
        getClientsApi(),
        getRolesApi(),
      ])
      setUsers(usersRes.data.data || [])
      setClientOptions(clientsRes.data.data || [])
      setRoleOptions(rolesRes.data.data || [])
    } catch (err) {
      if (err.isNetworkError) {
        setError('Cannot reach the server. Please ensure the account processing backend is running on port 8081.')
      } else {
        setError(err.response?.data?.message || 'Failed to load users. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }, [filterStatus, filterClient, filterRole])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  // ── Logout ───────────────────────────────────────────────────────────────────
  async function handleLogout() {
    setLoggingOut(true)
    await logout()
    navigate('/login', { replace: true })
  }

  // ── Delete confirm ───────────────────────────────────────────────────────────
  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteUserApi(deleteTarget.userId)
      setDeleteTarget(null)
      fetchUsers()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete user.')
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  // ── Client-side search filter ────────────────────────────────────────────────
  const displayedUsers = users.filter(u => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      u.username?.toLowerCase().includes(q)    ||
      u.email?.toLowerCase().includes(q)       ||
      u.clientName?.toLowerCase().includes(q)  ||
      u.tradingCompany?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
    )
  })

  const displayName = user?.fullName || user?.username || 'User'
  const initials    = displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  return (
    <div className="ump">

      {/* ── Sidebar ── */}
      <aside className={`ump-sidebar ${sidebarOpen ? 'ump-sidebar--open' : ''}`}>
        <div className="ump-sidebar__header">
          <Logo />
          <button className="ump-sidebar__close" onClick={() => setSidebarOpen(false)} aria-label="Close menu">✕</button>
        </div>
        <nav className="ump-sidebar__nav">
          {[
            { icon: '⊞', label: 'Dashboard', path: '/dashboard' },
            { icon: '👥', label: 'Users',     path: '/users',     active: true },
            { icon: '🔧', label: 'Settings',  path: '/dashboard' },
          ].map(item => (
            <button
              key={item.label}
              className={`ump-sidebar__nav-item ${item.active ? 'ump-sidebar__nav-item--active' : ''}`}
              onClick={() => { navigate(item.path); setSidebarOpen(false) }}
            >
              <span className="ump-sidebar__nav-icon" aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="ump-sidebar__footer">
          <Button variant="secondary" fullWidth loading={loggingOut} onClick={handleLogout}>
            Sign Out
          </Button>
        </div>
      </aside>

      {sidebarOpen && <div className="ump-overlay" onClick={() => setSidebarOpen(false)} aria-hidden="true"/>}

      {/* ── Main ── */}
      <main className="ump__main">

        {/* Top bar */}
        <header className="ump-topbar">
          <button className="ump-topbar__menu" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <span/><span/><span/>
          </button>
          <div className="ump-topbar__title">
            <button className="ump-topbar__back" onClick={() => navigate('/dashboard')} aria-label="Back to Dashboard">
              ← Dashboard
            </button>
            <h1>User Management</h1>
          </div>
          <div className="ump-topbar__user">
            <div className="ump-avatar">{initials}</div>
            <span className="ump-topbar__name">{displayName}</span>
            <Button variant="ghost" loading={loggingOut} onClick={handleLogout} className="ump-topbar__logout">
              Sign Out
            </Button>
          </div>
        </header>

        <div className="ump__content">

          {/* ── Page title + create button ── */}
          <div className="ump__page-header">
            <div>
              <h2 className="ump__page-title">All Users</h2>
              <p className="ump__page-subtitle">
                {loading ? 'Loading…' : `${displayedUsers.length} of ${users.length} users`}
              </p>
            </div>
            <Button variant="primary" onClick={() => setShowCreate(true)}>
              + Create User
            </Button>
          </div>

          {/* ── Error banner ── */}
          {error && (
            <AlertMessage type="error" message={error} />
          )}

          {/* ── Filters ── */}
          <div className="ump-filters">
            {/* Search */}
            <div className="ump-filters__search">
              <span className="ump-filters__search-icon" aria-hidden="true">🔍</span>
              <input
                type="search"
                placeholder="Search by username, email, client…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="ump-filters__search-input"
                aria-label="Search users"
              />
            </div>

            {/* Status filter pills */}
            <div className="ump-filters__status" role="group" aria-label="Filter by status">
              {STATUS_FILTERS.map(s => (
                <button
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  className={`ump-filter-pill ${filterStatus === s ? 'ump-filter-pill--active' : ''}`}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Client filter */}
            <select
              value={filterClient}
              onChange={e => setFilterClient(e.target.value)}
              className="ump-filters__select"
              aria-label="Filter by client"
            >
              <option value="">All Clients</option>
              {clientOptions.map(c => (
                <option key={c.clientName} value={c.clientName}>{c.clientName}</option>
              ))}
            </select>

            {/* Role filter */}
            <select
              value={filterRole}
              onChange={e => setFilterRole(e.target.value)}
              className="ump-filters__select"
              aria-label="Filter by role"
            >
              <option value="">All Roles</option>
              {roleOptions.map(r => (
                <option key={r.id} value={r.roles}>{r.roles}</option>
              ))}
            </select>

            {/* Reset filters */}
            {(filterStatus !== 'All' || filterClient || filterRole || search) && (
              <button
                onClick={() => { setFilterStatus('All'); setFilterClient(''); setFilterRole(''); setSearch('') }}
                className="ump-filters__reset"
              >
                ✕ Clear Filters
              </button>
            )}
          </div>

          {/* ── Table ── */}
          {loading ? (
            <div className="ump__loader">
              <LoadingSpinner size="lg" />
              <p>Loading users…</p>
            </div>
          ) : displayedUsers.length === 0 ? (
            <div className="ump__empty">
              <p>👥</p>
              <p>{users.length === 0 ? 'No users found. Create your first user.' : 'No users match the current filters.'}</p>
            </div>
          ) : (
            <div className="ump-table-wrap">
              <table className="ump-table" aria-label="Users table">
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Username</th>
                    <th scope="col">Email</th>
                    <th scope="col">Client</th>
                    <th scope="col">Trading Company</th>
                    <th scope="col">Role</th>
                    <th scope="col">Status</th>
                    <th scope="col">Created</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedUsers.map((u, idx) => (
                    <tr key={u.userId}>
                      <td className="ump-table__num">{idx + 1}</td>
                      <td className="ump-table__username">
                        <div className="ump-table__user-cell">
                          <div className="ump-table__avatar">
                            {u.username.slice(0, 2).toUpperCase()}
                          </div>
                          <span>{u.username}</span>
                        </div>
                      </td>
                      <td className="ump-table__email">{u.email}</td>
                      <td>{u.clientName}</td>
                      <td>{u.tradingCompany}</td>
                      <td>
                        <span className="ump-table__role-badge">{u.role}</span>
                      </td>
                      <td>
                        <StatusBadge status={u.userStatus} />
                      </td>
                      <td className="ump-table__date">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td>
                        <div className="ump-table__actions">
                          <button
                            className="ump-action-btn ump-action-btn--edit"
                            onClick={() => setEditTarget(u)}
                            title="Edit user"
                            aria-label={`Edit ${u.username}`}
                          >✏</button>
                          <button
                            className="ump-action-btn ump-action-btn--status"
                            onClick={() => setStatusChangeTarget(u)}
                            title="Change status"
                            aria-label={`Change status for ${u.username}`}
                          >⟳</button>
                          <button
                            className="ump-action-btn ump-action-btn--delete"
                            onClick={() => setDeleteTarget(u)}
                            title="Delete user"
                            aria-label={`Delete ${u.username}`}
                          >🗑</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* ── Modals ── */}

      {showCreate && (
        <UserFormModal
          mode="create"
          onSuccess={() => { setShowCreate(false); fetchUsers() }}
          onClose={() => setShowCreate(false)}
        />
      )}

      {editTarget && (
        <UserFormModal
          mode="edit"
          user={editTarget}
          onSuccess={() => { setEditTarget(null); fetchUsers() }}
          onClose={() => setEditTarget(null)}
        />
      )}

      {statusChangeTarget && (
        <StatusChangeModal
          user={statusChangeTarget}
          onSuccess={() => { setStatusChangeTarget(null); fetchUsers() }}
          onClose={() => setStatusChangeTarget(null)}
        />
      )}

      {/* ── Delete Confirmation ── */}
      {deleteTarget && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Confirm Delete">
          <div className="confirm-dialog">
            <h3 className="confirm-dialog__title">Delete User</h3>
            <p className="confirm-dialog__body">
              Are you sure you want to delete <strong>{deleteTarget.username}</strong>?
              This action cannot be undone.
            </p>
            <div className="confirm-dialog__actions">
              <Button variant="secondary" onClick={() => setDeleteTarget(null)} disabled={deleting}>
                Cancel
              </Button>
              <Button variant="primary" onClick={confirmDelete} loading={deleting}
                      style={{ background: '#e53e3e', borderColor: '#e53e3e' }}>
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
