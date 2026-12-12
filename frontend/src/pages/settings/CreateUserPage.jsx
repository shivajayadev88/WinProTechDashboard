import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import AppLayout from '../../components/AppLayout.jsx'
import InputField from '../../components/InputField.jsx'
import Button from '../../components/Button.jsx'
import AlertMessage from '../../components/AlertMessage.jsx'
import SelectField from '../../components/users/SelectField.jsx'
import {
  createUserApi,
  getClientsApi,
  getTradingCompaniesApi,
  getRolesApi,
} from '../../api/userApi.js'
import './CreateUserPage.css'

const STATUS_OPTIONS = [
  { value: 'Active',   label: 'Active'   },
]

const INITIAL_FORM = {
  firstName:      '',
  lastName:       '',
  email:          '',
  password:       '',
  clientTradingCompanies: [{ rowId: 0, clientName: '', tradingCompanies: [] }],
  role:           '',
  userStatus:     'Active',
}

// ── Multi-select checkbox dropdown ────────────────────────────────────────────
// Styled to match existing SelectField design tokens exactly.
function MultiSelectField({
  id,
  label,
  options = [],       // [{ value, label }]
  selected = [],      // string[]
  onChange,           // (newSelected: string[]) => void
  placeholder,
  error,
  disabled = false,
  required = false,
}) {
  const [open, setOpen] = useState(false)
  const wrapperRef      = useRef(null)

  // Close on outside click
  useEffect(() => {
    function handleOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    if (open) document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [open])

  // Close on Escape
  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') setOpen(false)
    }
    if (open) document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open])

  const allSelected = options.length > 0 && selected.length === options.length

  function toggleAll() {
    if (allSelected) {
      onChange([])
    } else {
      onChange(options.map(o => o.value))
    }
  }

  function toggleOne(value) {
    if (selected.includes(value)) {
      onChange(selected.filter(v => v !== value))
    } else {
      onChange([...selected, value])
    }
  }

  // Display text shown in the trigger button.
  // Show the single name when only one is selected; show a compact count
  // summary for 2+ selections so the trigger never overflows its cell.
  const displayText = selected.length === 0
    ? placeholder || '— Select —'
    : selected.length === 1
    ? selected[0]
    : `${selected.length} companies selected`

  const hasValue = selected.length > 0

  return (
    <div
      ref={wrapperRef}
      className={`ms-field${error ? ' ms-field--error' : ''}${disabled ? ' ms-field--disabled' : ''}`}
    >
      <label className="select-field__label" id={`${id}-label`}>
        {label}
        {required && <span className="select-field__required" aria-hidden="true"> *</span>}
      </label>

      {/* Trigger */}
      <div className="ms-field__wrapper">
        <button
          type="button"
          id={id}
          className={`ms-field__trigger${hasValue ? ' ms-field__trigger--has-value' : ''}`}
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

        {/* Dropdown panel */}
        {open && (
          <div className="ms-field__dropdown" role="listbox" aria-multiselectable="true" aria-label={label}>

            {/* Select All row */}
            {options.length > 1 && (
              <label className="ms-field__option ms-field__option--all">
                <input
                  type="checkbox"
                  className="ms-field__checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                />
                <span className="ms-field__option-label ms-field__option-label--all">
                  Select All
                </span>
              </label>
            )}

            {options.length === 0 ? (
              <p className="ms-field__empty">{placeholder || 'No options available'}</p>
            ) : (
              options.map(opt => (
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
            )}
          </div>
        )}
      </div>

      {error && (
        <p className="select-field__error" role="alert">⚠ {error}</p>
      )}
    </div>
  )
}

// ── CreateUserPage ────────────────────────────────────────────────────────────
export default function CreateUserPage() {
  const navigate = useNavigate()
  const nextCompanyRowId = useRef(1)
  const companyRequestIds = useRef({})

  const [form,          setForm]          = useState(INITIAL_FORM)
  const [fieldErrors,   setFieldErrors]   = useState({})
  const [globalError,   setGlobalError]   = useState('')
  const [successMsg,    setSuccessMsg]    = useState('')
  const [saving,        setSaving]        = useState(false)
  const [showPass,      setShowPass]      = useState(false)

  // Lookup data
  const [clients,          setClients]          = useState([])
  const [tradingCompanies, setTradingCompanies] = useState({})
  const [roles,            setRoles]            = useState([])
  const [loadingLookups,   setLoadingLookups]   = useState(true)
  const [loadingCompanies, setLoadingCompanies] = useState({})

  // Load clients + roles on mount
  useEffect(() => {
    Promise.all([getClientsApi(), getRolesApi()])
      .then(([c, r]) => {
        setClients(c.data.data || [])
        setRoles(r.data.data || [])
      })
      .catch(() => setGlobalError('Failed to load form options. Please refresh.'))
      .finally(() => setLoadingLookups(false))
  }, [])

  function loadTradingCompanies(rowIndex, clientName) {
    if (!clientName) {
      companyRequestIds.current[rowIndex] = (companyRequestIds.current[rowIndex] || 0) + 1
      setLoadingCompanies(prev => ({ ...prev, [rowIndex]: false }))
      setTradingCompanies(prev => ({ ...prev, [rowIndex]: [] }))
      return
    }
    const requestId = (companyRequestIds.current[rowIndex] || 0) + 1
    companyRequestIds.current[rowIndex] = requestId
    setLoadingCompanies(prev => ({ ...prev, [rowIndex]: true }))
    getTradingCompaniesApi(clientName)
      .then(res => {
        if (companyRequestIds.current[rowIndex] === requestId)
          setTradingCompanies(prev => ({ ...prev, [rowIndex]: res.data.data || [] }))
      })
      .catch(() => {
        if (companyRequestIds.current[rowIndex] === requestId)
          setTradingCompanies(prev => ({ ...prev, [rowIndex]: [] }))
      })
      .finally(() => {
        if (companyRequestIds.current[rowIndex] === requestId)
          setLoadingCompanies(prev => ({ ...prev, [rowIndex]: false }))
      })
  }

  function handleChange(field, value) {
    setForm(prev => {
      const next = { ...prev, [field]: value }
      return next
    })
    if (fieldErrors[field]) setFieldErrors(p => ({ ...p, [field]: '' }))
    if (globalError) setGlobalError('')
    if (successMsg)  setSuccessMsg('')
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
    setSuccessMsg('')
  }

  function validate() {
    const errs = {}
    if (!form.firstName.trim())
      errs.firstName = 'First Name is required.'
    if (!form.email.trim())
      errs.email = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      errs.email = 'Enter a valid email address.'
    if (!form.password)
      errs.password = 'Password is required.'
    else if (form.password.length < 4)
      errs.password = 'Password must be at least 4 characters.'
    if (form.clientTradingCompanies.some(row => !row.clientName || row.tradingCompanies.length === 0))
      errs.clientTradingCompanies = 'Select a Client and at least one Trading Company for every row.'
    const selectedPairs = form.clientTradingCompanies.flatMap(row =>
      row.tradingCompanies.map(company => `${row.clientName}\u0000${company}`)
    )
    const uniquePairs = new Set(selectedPairs)
    if (uniquePairs.size !== selectedPairs.length)
      errs.clientTradingCompanies = 'Duplicate Client and Trading Company combinations are not allowed.'
    if (!form.role)
      errs.role = 'Role is required.'
    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setGlobalError('')
    setSuccessMsg('')
    setFieldErrors({})

    const errs = validate()
    if (Object.keys(errs).length > 0) { setFieldErrors(errs); return }

    // Combine First Name + Last Name → username
    const combinedUsername = [form.firstName.trim(), form.lastName.trim()]
      .filter(Boolean)
      .join(' ')

    const payload = {
      username:          combinedUsername,
      email:             form.email.trim().toLowerCase(),
      password:          form.password,
      clientTradingCompanies: form.clientTradingCompanies.flatMap(({ clientName, tradingCompanies }) =>
        tradingCompanies.map(tradingCompanyName => ({ clientName, tradingCompanyName }))
      ),
      role:              form.role,
      userStatus:        form.userStatus,
    }

    setSaving(true)
    try {
      await createUserApi(payload)
      setSuccessMsg(`User "${combinedUsername}" has been created successfully.`)
      setForm(INITIAL_FORM)
      setTradingCompanies({})
    } catch (err) {
      if (err.isNetworkError) {
        setGlobalError('Cannot reach the server. Please check the backend is running.')
      } else if (err.response) {
        const d = err.response.data
        if (d?.errors && Object.keys(d.errors).length > 0) {
          // Map backend "username" errors back to firstName for display
          const mapped = { ...d.errors }
          if (mapped.username) { mapped.firstName = mapped.username; delete mapped.username }
          if (mapped.tradingCompany) { mapped.tradingCompanies = mapped.tradingCompany; delete mapped.tradingCompany }
          setFieldErrors(mapped)
        } else if (err.response.status === 403) {
          setGlobalError('You do not have permission to create users.')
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

  const clientOptions      = clients.map(c => ({ value: c.clientName, label: c.clientName }))
  const roleOptions        = roles.map(r => ({ value: r.roles, label: r.roles }))

  return (
    <AppLayout>
      <div className="cu-page">

        {/* Page header — unchanged */}
        <div className="cu-page__header">
          <button className="cu-page__back" onClick={() => navigate('/dashboard')} aria-label="Back to Dashboard">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
            Dashboard
          </button>
          <h1 className="cu-page__title">Create New User</h1>
          <p className="cu-page__subtitle">Add a new user to the system. All fields marked * are required.</p>
        </div>

        {/* Card — unchanged */}
        <div className="cu-card">
          {successMsg && <AlertMessage type="success" message={successMsg} />}
          {globalError && <AlertMessage type="error" message={globalError} />}

          <form onSubmit={handleSubmit} noValidate aria-label="Create user form">
            <div className="cu-form-grid">

              {/* ── First Name (mandatory) ── */}
              <InputField
                id="cu-first-name"
                label="First Name"
                value={form.firstName}
                onChange={e => handleChange('firstName', e.target.value)}
                placeholder="e.g. John"
                error={fieldErrors.firstName}
                disabled={saving || loadingLookups}
                required
              />

              {/* ── Last Name (optional) ── */}
              <InputField
                id="cu-last-name"
                label="Last Name"
                value={form.lastName}
                onChange={e => handleChange('lastName', e.target.value)}
                placeholder="e.g. Smith (optional)"
                error={fieldErrors.lastName}
                disabled={saving || loadingLookups}
              />

              {/* ── Email ── */}
              <InputField
                id="cu-email"
                label="Email"
                type="email"
                value={form.email}
                onChange={e => handleChange('email', e.target.value)}
                placeholder="e.g. john@winprotech.com"
                error={fieldErrors.email}
                disabled={saving || loadingLookups}
                required
              />

              {/* ── Password ── */}
              <InputField
                id="cu-password"
                label="Password"
                type={showPass ? 'text' : 'password'}
                value={form.password}
                onChange={e => handleChange('password', e.target.value)}
                placeholder="Min. 4 characters"
                error={fieldErrors.password}
                disabled={saving || loadingLookups}
                required
                autoComplete="new-password"
                suffix={
                  <button
                    type="button"
                    className="cu-pass-toggle"
                    onClick={() => setShowPass(v => !v)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    tabIndex={0}
                  >
                    {showPass
                      ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                      : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    }
                  </button>
                }
              />

              {/* ── Client and Trading Company combinations ── */}
              {form.clientTradingCompanies.map((row, index) => {
                const rowCompanies = Array.from(new Map(
                  (tradingCompanies[row.rowId] || []).map(tc => [
                    tc.tradingCompany.trim().toLowerCase(),
                    { value: tc.tradingCompany.trim(), label: tc.tradingCompany.trim() },
                  ])
                ).values())
                const tcPlaceholder = !row.clientName
                  ? '— Select a client first —'
                  : loadingCompanies[row.rowId]
                  ? 'Loading companies…'
                  : rowCompanies.length === 0 ? 'No companies found' : '— Select Trading Companies —'
                return (
                  <React.Fragment key={row.rowId}>
                    <SelectField
                      id={`cu-client-${index}`}
                      label="Client"
                      value={row.clientName}
                      onChange={e => updateClientCompany(row.rowId, 'clientName', e.target.value)}
                      options={clientOptions}
                      placeholder={loadingLookups ? 'Loading clients…' : '— Select Client —'}
                      disabled={saving || loadingLookups}
                      required
                    />
                    <div className="cu-company-row-control">
                    <MultiSelectField
                      id={`cu-trading-company-${index}`}
                      label="Trading Company"
                      selected={row.tradingCompanies}
                      onChange={value => updateClientCompany(row.rowId, 'tradingCompanies', value)}
                      options={rowCompanies}
                      placeholder={tcPlaceholder}
                      error={index === 0 ? fieldErrors.clientTradingCompanies : undefined}
                      disabled={saving || !row.clientName || loadingCompanies[row.rowId]}
                      required
                    />
                    {index === 0 ? (
                      <button type="button" className="cu-row-action cu-row-action--add" aria-label="Add client and trading company" onClick={() => setForm(prev => ({ ...prev, clientTradingCompanies: [...prev.clientTradingCompanies, { rowId: nextCompanyRowId.current++, clientName: '', tradingCompanies: [] }] }))} disabled={saving}>+</button>
                    ) : (
                      <button type="button" className="cu-row-action cu-row-action--remove" aria-label="Remove client and trading company" onClick={() => { setForm(prev => ({ ...prev, clientTradingCompanies: prev.clientTradingCompanies.filter(item => item.rowId !== row.rowId) })); setTradingCompanies(prev => { const next = { ...prev }; delete next[row.rowId]; return next }) }} disabled={saving}>×</button>
                    )}
                    </div>
                  </React.Fragment>
                )
              })}

              {/* ── Role ── */}
              <SelectField
                id="cu-role"
                label="Role"
                value={form.role}
                onChange={e => handleChange('role', e.target.value)}
                options={roleOptions}
                placeholder={loadingLookups ? 'Loading roles…' : '— Select Role —'}
                error={fieldErrors.role}
                disabled={saving || loadingLookups}
                required
              />

              {/* ── User Status ── */}
              <SelectField
                id="cu-status"
                label="User Status"
                value={form.userStatus}
                onChange={e => handleChange('userStatus', e.target.value)}
                options={STATUS_OPTIONS}
                error={fieldErrors.userStatus}
                disabled
                required
              />

            </div>

            <div className="cu-form-actions">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setForm(INITIAL_FORM)
                  setFieldErrors({})
                  setGlobalError('')
                  setSuccessMsg('')
                  setTradingCompanies({})
                }}
                disabled={saving}
              >
                Reset
              </Button>
              <Button type="submit" variant="primary" loading={saving}>
                Create User
              </Button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  )
}
