import React, { useState, useEffect, useRef } from 'react'
import InputField from '../InputField.jsx'
import Button from '../Button.jsx'
import AlertMessage from '../AlertMessage.jsx'
import SelectField from './SelectField.jsx'
import {
  getClientsApi,
  getTradingCompaniesApi,
  getRolesApi,
  getUserByIdApi,
  createUserApi,
  updateUserApi,
} from '../../api/userApi.js'
import './UserFormModal.css'

const STATUS_OPTIONS = [
  { value: 'Active',   label: 'Active'   },
  { value: 'Inactive', label: 'Inactive' },
]

function buildClientCompanyRows(user) {
  const selections = user?.clientTradingCompanies || []
  const grouped = new Map()
  selections.forEach(({ clientName, tradingCompanyName }) => {
    if (!clientName || !tradingCompanyName) return
    if (!grouped.has(clientName)) grouped.set(clientName, [])
    if (!grouped.get(clientName).includes(tradingCompanyName)) grouped.get(clientName).push(tradingCompanyName)
  })

  // Retain compatibility with older user responses that expose one client and a list of companies.
  if (grouped.size === 0 && user?.clientName) {
    const companies = user.tradingCompanies || []
    grouped.set(user.clientName, companies.map(company => typeof company === 'string' ? company : company.tradingCompany).filter(Boolean))
  }

  const rows = Array.from(grouped, ([clientName, tradingCompanies], rowId) => ({ rowId, clientName, tradingCompanies }))
  return rows.length ? rows : [{ rowId: 0, clientName: '', tradingCompanies: [] }]
}

// ── Multi-select checkbox dropdown ────────────────────────────────────────────
// Identical to the one in CreateUserPage — reused here for Edit User.
function MultiSelectField({
  id,
  label,
  options = [],
  selected = [],
  onChange,
  placeholder,
  error,
  disabled = false,
  required = false,
}) {
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef(null)

  useEffect(() => {
    function handleOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target))
        setOpen(false)
    }
    if (open) document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [open])

  useEffect(() => {
    function handleKey(e) { if (e.key === 'Escape') setOpen(false) }
    if (open) document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open])

  const allSelected = options.length > 0 && selected.length === options.length

  function toggleAll() {
    onChange(allSelected ? [] : options.map(o => o.value))
  }

  function toggleOne(value) {
    onChange(selected.includes(value)
      ? selected.filter(v => v !== value)
      : [...selected, value])
  }

  const displayText = selected.length === 0
    ? (placeholder || '— Select —')
    : selected.length === 1
    ? selected[0]
    : `${selected.length} companies selected`

  return (
    <div
      ref={wrapperRef}
      className={`ms-field${error ? ' ms-field--error' : ''}${disabled ? ' ms-field--disabled' : ''}`}
    >
      <label className="select-field__label" id={`${id}-label`}>
        {label}
        {required && <span className="select-field__required" aria-hidden="true"> *</span>}
      </label>

      <div className="ms-field__wrapper">
        <button
          type="button"
          id={id}
          className={`ms-field__trigger${selected.length > 0 ? ' ms-field__trigger--has-value' : ''}`}
          onClick={() => !disabled && setOpen(v => !v)}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={`${id}-label`}
          aria-invalid={!!error}
          title={selected.length > 0 ? selected.join(', ') : undefined}
        >
          <span className="ms-field__trigger-text">{displayText}</span>
          <span className="ms-field__trigger-badges" aria-hidden="true">
            {selected.length > 0 && (
              <span className="ms-field__badge">{selected.length}</span>
            )}
          </span>
          <svg
            className={`ms-field__chevron${open ? ' ms-field__chevron--open' : ''}`}
            width="12" height="12" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2.5"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
          >
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>

        {open && (
          <div className="ms-field__dropdown" role="listbox" aria-multiselectable="true" aria-label={label}>
            {options.length > 1 && (
              <label className="ms-field__option ms-field__option--all">
                <input
                  type="checkbox"
                  className="ms-field__checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                />
                <span className="ms-field__option-label ms-field__option-label--all">Select All</span>
              </label>
            )}
            {options.length === 0
              ? <p className="ms-field__empty">{placeholder || 'No options available'}</p>
              : options.map(opt => (
                  <label key={opt.value} className="ms-field__option">
                    <input
                      type="checkbox"
                      className="ms-field__checkbox"
                      checked={selected.includes(opt.value)}
                      onChange={() => toggleOne(opt.value)}
                    />
                    <span className="ms-field__option-label">{opt.label}</span>
                  </label>
                ))
            }
          </div>
        )}
      </div>

      {error && <p className="select-field__error" role="alert">⚠ {error}</p>}
    </div>
  )
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Split a full username into { firstName, lastName }.
 * "Nagesh S"     → { firstName: "Nagesh",  lastName: "S" }
 * "Rahul Kumar"  → { firstName: "Rahul",   lastName: "Kumar" }
 * "Nagesh"       → { firstName: "Nagesh",  lastName: "" }
 */
function splitUsername(username = '') {
  const parts = username.trim().split(' ')
  const firstName = parts[0] || ''
  const lastName  = parts.slice(1).join(' ')
  return { firstName, lastName }
}

// ── UserFormModal ─────────────────────────────────────────────────────────────
/**
 * Props:
 *   mode      — 'create' | 'edit'
 *   user      — existing UserResponse (only for edit)
 *   onSuccess — called after success
 *   onClose   — dismiss modal
 */
export default function UserFormModal({ mode = 'create', user, onSuccess, onClose, fetchLatestUser = false }) {
  const isEdit = mode === 'edit'
  const nextCompanyRowId = useRef(isEdit ? buildClientCompanyRows(user).length : 1)
  const companyRequestIds = useRef({})

  // For edit: split existing username into first/last
  const { firstName: initFirst, lastName: initLast } = isEdit
    ? splitUsername(user.username)
    : { firstName: '', lastName: '' }

  // ── Form state ─────────────────────────────────────────────────────────────
  const [form, setForm] = useState({
    firstName:        initFirst,
    lastName:         initLast,
    email:            isEdit ? user.email      : '',
    password:         '',
    clientName:       isEdit ? user.clientName : '',
    tradingCompanies: isEdit ? (user.tradingCompanies || []) : [],
    clientTradingCompanies: isEdit ? buildClientCompanyRows(user) : [{ rowId: 0, clientName: '', tradingCompanies: [] }],
    role:             isEdit ? user.role        : '',
    userStatus:       isEdit ? user.userStatus  : 'Active',
  })

  const [fieldErrors, setFieldErrors] = useState({})
  const [globalError, setGlobalError] = useState('')
  const [saving,      setSaving]      = useState(false)
  const [loadingUser, setLoadingUser] = useState(isEdit && fetchLatestUser)
  const [loadedUser,  setLoadedUser]  = useState(null)

  // ── Lookup data ────────────────────────────────────────────────────────────
  const [clients,          setClients]          = useState([])
  const [tradingCompanies, setTradingCompanies] = useState({})
  const [roles,            setRoles]            = useState([])
  const [loadingClients,   setLoadingClients]   = useState(true)
  const [loadingCompanies, setLoadingCompanies] = useState({})
  const [loadingRoles,     setLoadingRoles]     = useState(true)

  // Load clients + roles on mount
  useEffect(() => {
    Promise.all([getClientsApi(), getRolesApi()])
      .then(([clientsRes, rolesRes]) => {
        setClients(clientsRes.data.data || [])
        setRoles(rolesRes.data.data || [])
      })
      .catch(() => setGlobalError('Failed to load form data. Please try again.'))
      .finally(() => { setLoadingClients(false); setLoadingRoles(false) })
  }, [])

  // Load the selected user's latest details by user_id before editing.
  useEffect(() => {
    if (!isEdit || !fetchLatestUser || !user?.userId) return undefined
    let active = true
    setLoadingUser(true)
    setLoadedUser(null)
    getUserByIdApi(user.userId)
      .then(res => {
        const details = res.data.data
        if (!active) return
        if (Number(details?.userId) !== Number(user.userId)) {
          throw new Error('The server returned details for a different user.')
        }
        const { firstName, lastName } = splitUsername(details.username)
        setLoadedUser(details)
        setForm({
          firstName,
          lastName,
          email: details.email || '',
          password: '',
          clientName: details.clientName || '',
          tradingCompanies: details.tradingCompanies || [],
          clientTradingCompanies: buildClientCompanyRows(details),
          role: details.role || '',
          userStatus: details.userStatus || '',
        })
        buildClientCompanyRows(details).forEach(row => loadTradingCompanies(row.rowId, row.clientName))
      })
      .catch(err => {
        if (active) setGlobalError(err.response?.data?.message || err.message || 'Failed to load user details. Please try again.')
      })
      .finally(() => { if (active) setLoadingUser(false) })
    return () => { active = false }
  }, [isEdit, fetchLatestUser, user?.userId])

  useEffect(() => {
    if (!isEdit || fetchLatestUser) return
    buildClientCompanyRows(user).forEach(row => loadTradingCompanies(row.rowId, row.clientName))
  }, [isEdit, fetchLatestUser, user?.userId])

  function loadTradingCompanies(rowId, clientName) {
    if (!clientName) {
      companyRequestIds.current[rowId] = (companyRequestIds.current[rowId] || 0) + 1
      setLoadingCompanies(prev => ({ ...prev, [rowId]: false }))
      setTradingCompanies(prev => ({ ...prev, [rowId]: [] }))
      return
    }
    const requestId = (companyRequestIds.current[rowId] || 0) + 1
    companyRequestIds.current[rowId] = requestId
    setLoadingCompanies(prev => ({ ...prev, [rowId]: true }))
    getTradingCompaniesApi(clientName)
      .then(res => {
        if (companyRequestIds.current[rowId] === requestId)
          setTradingCompanies(prev => ({ ...prev, [rowId]: res.data.data || [] }))
      })
      .catch(() => {
        if (companyRequestIds.current[rowId] === requestId)
          setTradingCompanies(prev => ({ ...prev, [rowId]: [] }))
      })
      .finally(() => {
        if (companyRequestIds.current[rowId] === requestId)
          setLoadingCompanies(prev => ({ ...prev, [rowId]: false }))
      })
  }

  function updateClientCompany(rowId, field, value) {
    setForm(prev => ({
      ...prev,
      clientTradingCompanies: prev.clientTradingCompanies.map(row =>
        row.rowId === rowId
          ? { ...row, [field]: value, ...(field === 'clientName' ? { tradingCompanies: [] } : {}) }
          : row
      ),
    }))
    if (field === 'clientName') loadTradingCompanies(rowId, value)
    setFieldErrors(prev => ({ ...prev, clientTradingCompanies: '' }))
    setGlobalError('')
  }

  // ── Field change handler ───────────────────────────────────────────────────
  function handleChange(field, value) {
    setForm(prev => {
      const next = { ...prev, [field]: value }
      if (field === 'clientName') {
        next.tradingCompanies = []
        loadTradingCompanies(0, value)
      }
      return next
    })
    if (fieldErrors[field]) setFieldErrors(p => ({ ...p, [field]: '' }))
    if (globalError) setGlobalError('')
  }

  // ── Validation ─────────────────────────────────────────────────────────────
  function validate() {
    const errs = {}
    if (!form.firstName.trim())           errs.firstName        = 'First Name is required.'
    if (!form.email.trim())               errs.email            = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
                                          errs.email            = 'Enter a valid email address.'
    if (!isEdit && !form.password)        errs.password         = 'Password is required.'
    if (isEdit) {
      if (form.clientTradingCompanies.some(row => !row.clientName || row.tradingCompanies.length === 0))
        errs.clientTradingCompanies = 'Select a Client and at least one Trading Company for every row.'
      const pairs = form.clientTradingCompanies.flatMap(row => row.tradingCompanies.map(company => `${row.clientName}\u0000${company}`))
      if (new Set(pairs).size !== pairs.length)
        errs.clientTradingCompanies = 'Duplicate Client and Trading Company combinations are not allowed.'
    } else {
      if (!form.clientName) errs.clientName = 'Client name is required.'
      if (form.tradingCompanies.length === 0) errs.tradingCompanies = 'At least one Trading Company is required.'
    }
    if (!form.role)                       errs.role             = 'Role is required.'
    if (!form.userStatus)                 errs.userStatus       = 'Status is required.'
    return errs
  }

  // ── Submit ─────────────────────────────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault()
    if (saving || loadingUser || (isEdit && fetchLatestUser && !loadedUser)) return
    setGlobalError('')
    setFieldErrors({})

    const errs = validate()
    if (Object.keys(errs).length > 0) { setFieldErrors(errs); return }

    // Combine First Name + Last Name → username (same logic as CreateUserPage)
    const combinedUsername = [form.firstName.trim(), form.lastName.trim()]
      .filter(Boolean)
      .join(' ')

    setSaving(true)
    try {
      let res
      if (isEdit) {
        const originalUser = (fetchLatestUser && loadedUser) || user
        const payload = {}
        // Only include fields that changed
        if (combinedUsername !== originalUser.username) payload.username         = combinedUsername
        if (form.email        !== originalUser.email)   payload.email            = form.email.trim().toLowerCase()
        if (form.password.trim())                  payload.password         = form.password
        if (form.role         !== originalUser.role)        payload.role             = form.role
        if (form.userStatus   !== originalUser.userStatus)  payload.userStatus       = form.userStatus
        payload.clientTradingCompanies = form.clientTradingCompanies.flatMap(({ clientName, tradingCompanies }) =>
          tradingCompanies.map(tradingCompanyName => ({ clientName, tradingCompanyName }))
        )

        res = await updateUserApi(user.userId, payload)
      } else {
        const payload = {
          username:         combinedUsername,
          email:            form.email.trim().toLowerCase(),
          password:         form.password,
          clientName:       form.clientName,
          tradingCompanies: form.tradingCompanies,
          role:             form.role,
          userStatus:       form.userStatus,
        }
        res = await createUserApi(payload)
      }
      onSuccess(res.data.data)
    } catch (err) {
      if (err.isNetworkError) {
        setGlobalError('Cannot reach the server. Please check the backend is running.')
      } else if (err.response) {
        const d = err.response.data
        if (d?.errors && Object.keys(d.errors).length > 0) {
          const mapped = { ...d.errors }
          if (mapped.username) { mapped.firstName = mapped.username; delete mapped.username }
          setFieldErrors(mapped)
        } else {
          setGlobalError(d?.message || 'An error occurred. Please try again.')
        }
      } else {
        setGlobalError('Something went wrong. Please try again.')
      }
    } finally {
      setSaving(false)
    }
  }

  // ── Derived options ────────────────────────────────────────────────────────
  const clientOptions      = clients.map(c => ({ value: c.clientName, label: c.clientName }))
  const tradingCompanyOpts = (tradingCompanies[0] || []).map(tc => ({ value: tc.tradingCompany, label: tc.tradingCompany }))
  const roleOptions        = roles.map(r => ({ value: r.roles, label: r.roles }))

  const tcPlaceholder = !form.clientName
    ? '— Select a client first —'
    : loadingCompanies[0]
    ? 'Loading companies…'
    : tradingCompanyOpts.length === 0
    ? 'No companies found'
    : '— Select Trading Companies —'

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true"
         aria-label={isEdit ? 'Edit User' : 'Create User'}>
      <div className="modal-card">

        {/* Header */}
        <div className="modal-card__header">
          <h2 className="modal-card__title">
            {isEdit ? `Edit User — ${user.username}` : 'Create New User'}
          </h2>
          <button className="modal-card__close" onClick={onClose}
                  aria-label="Close" type="button">✕</button>
        </div>

        {/* Body */}
        <form className="modal-card__form" onSubmit={handleSubmit} noValidate>
          {globalError && <AlertMessage type="error" message={globalError} />}

          <div className="form-grid">

            {/* ── First Name (mandatory) ── */}
            <InputField
              id="um-first-name"
              label="First Name"
              value={form.firstName}
              onChange={e => handleChange('firstName', e.target.value)}
              placeholder="e.g. John"
              error={fieldErrors.firstName}
              disabled={saving || loadingUser}
              required
            />

            {/* ── Last Name (optional) ── */}
            <InputField
              id="um-last-name"
              label="Last Name"
              value={form.lastName}
              onChange={e => handleChange('lastName', e.target.value)}
              placeholder="e.g. Smith (optional)"
              error={fieldErrors.lastName}
              disabled={saving || loadingUser}
            />

            {/* ── Email ── */}
            <InputField
              id="um-email"
              label="Email"
              type="email"
              value={form.email}
              onChange={e => handleChange('email', e.target.value)}
              placeholder="e.g. john@winpro.com"
              error={fieldErrors.email}
              disabled={saving || loadingUser}
              required
            />

            {/* ── Password ── */}
            <InputField
              id="um-password"
              label={isEdit ? 'New Password (leave blank to keep current)' : 'Password'}
              type="password"
              value={form.password}
              onChange={e => handleChange('password', e.target.value)}
              placeholder={isEdit ? 'Leave blank to keep existing' : 'Enter password'}
              error={fieldErrors.password}
              disabled={saving || loadingUser}
              required={!isEdit}
              autoComplete="new-password"
            />

            {isEdit ? form.clientTradingCompanies.map((row, index) => {
              const rowCompanies = Array.from(new Map(
                (tradingCompanies[row.rowId] || []).map(tc => [
                  tc.tradingCompany.trim().toLowerCase(),
                  { value: tc.tradingCompany.trim(), label: tc.tradingCompany.trim() },
                ])
              ).values())
              const placeholder = !row.clientName
                ? '— Select a client first —'
                : loadingCompanies[row.rowId]
                ? 'Loading companies…'
                : rowCompanies.length === 0 ? 'No companies found' : '— Select Trading Companies —'
              return <React.Fragment key={row.rowId}>
                <SelectField
                  id={`um-client-${index}`}
                  label="Client"
                  value={row.clientName}
                  onChange={e => updateClientCompany(row.rowId, 'clientName', e.target.value)}
                  options={clientOptions}
                  placeholder={loadingClients ? 'Loading clients…' : '— Select Client —'}
                  error={index === 0 ? fieldErrors.clientTradingCompanies : undefined}
                  disabled={saving || loadingUser || loadingClients}
                  required
                />
                <div className="um-company-row-control">
                  <MultiSelectField
                    id={`um-trading-company-${index}`}
                    label="Trading Company"
                    options={rowCompanies}
                    selected={row.tradingCompanies}
                    onChange={value => updateClientCompany(row.rowId, 'tradingCompanies', value)}
                    placeholder={placeholder}
                    error={index === 0 ? fieldErrors.clientTradingCompanies : undefined}
                    disabled={saving || loadingUser || !row.clientName || loadingCompanies[row.rowId]}
                    required
                  />
                  {index === 0 ? (
                    <button type="button" className="um-row-action um-row-action--add" aria-label="Add client and trading company" onClick={() => setForm(prev => ({ ...prev, clientTradingCompanies: [...prev.clientTradingCompanies, { rowId: nextCompanyRowId.current++, clientName: '', tradingCompanies: [] }] }))} disabled={saving}>+</button>
                  ) : (
                    <button type="button" className="um-row-action um-row-action--remove" aria-label="Remove client and trading company" onClick={() => { setForm(prev => ({ ...prev, clientTradingCompanies: prev.clientTradingCompanies.filter(item => item.rowId !== row.rowId) })); setTradingCompanies(prev => { const next = { ...prev }; delete next[row.rowId]; return next }) }} disabled={saving}>×</button>
                  )}
                </div>
              </React.Fragment>
            }) : <>
              <SelectField
                id="um-client"
                label="Client Name"
                value={form.clientName}
                onChange={e => handleChange('clientName', e.target.value)}
                options={clientOptions}
                placeholder={loadingClients ? 'Loading clients…' : '— Select Client —'}
                error={fieldErrors.clientName}
                disabled={saving || loadingUser || loadingClients}
                required
              />
              <MultiSelectField
                id="um-trading-company"
                label="Trading Company"
                options={tradingCompanyOpts}
                selected={form.tradingCompanies}
                onChange={val => handleChange('tradingCompanies', val)}
                placeholder={tcPlaceholder}
                error={fieldErrors.tradingCompanies}
                disabled={saving || loadingUser || !form.clientName || loadingCompanies[0]}
                required
              />
            </>}

            {/* ── Role ── */}
            <SelectField
              id="um-role"
              label="Role"
              value={form.role}
              onChange={e => handleChange('role', e.target.value)}
              options={roleOptions}
              placeholder={loadingRoles ? 'Loading roles…' : '— Select Role —'}
              error={fieldErrors.role}
              disabled={saving || loadingUser || loadingRoles}
              required
            />

            {/* ── User Status ── */}
            <SelectField
              id="um-status"
              label="User Status"
              value={form.userStatus}
              onChange={e => handleChange('userStatus', e.target.value)}
              options={STATUS_OPTIONS}
              error={fieldErrors.userStatus}
              disabled={saving || loadingUser}
              required
            />

          </div>

          {loadingUser && <p className="modal-card__loading" role="status">Loading user details…</p>}

          {/* Actions */}
          <div className="modal-card__actions">
            <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving} disabled={loadingUser || (isEdit && fetchLatestUser && !loadedUser)}>
              {isEdit ? 'Save Changes' : 'Create User'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
