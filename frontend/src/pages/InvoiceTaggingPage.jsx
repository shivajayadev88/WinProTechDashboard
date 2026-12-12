import React, { useEffect, useMemo, useRef, useState } from 'react'
import AppLayout from '../components/AppLayout.jsx'
import AlertMessage from '../components/AlertMessage.jsx'
import Button from '../components/Button.jsx'
import SelectField from '../components/users/SelectField.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getTradingCompaniesApi } from '../api/userApi.js'
import './InvoiceTaggingPage.css'

const SAMPLE_COUNTS = [
  { received: 50, automation: 30 },
  { received: 80, automation: 55 },
  { received: 120, automation: 90 },
  { received: 65, automation: 40 },
]

function normalizeName(value) {
  return String(value || '').trim().toLowerCase()
}

function assignedSelectionsFor(user) {
  if (Array.isArray(user?.clientTradingCompanies) && user.clientTradingCompanies.length) {
    return user.clientTradingCompanies
      .filter(selection => selection?.clientName && selection?.tradingCompanyName)
      .map(selection => ({
        clientName: selection.clientName.trim(),
        tradingCompanyName: selection.tradingCompanyName.trim(),
      }))
  }

  // Compatibility with older profile responses that expose one client and a company list.
  if (!user?.clientName) return []
  return (user.tradingCompanies || [])
    .map(company => typeof company === 'string' ? company : company?.tradingCompany)
    .filter(Boolean)
    .map(tradingCompanyName => ({ clientName: user.clientName.trim(), tradingCompanyName: tradingCompanyName.trim() }))
}

function ManualConfirmation({ onNo, onYes }) {
  useEffect(() => {
    function handleEscape(event) {
      if (event.key === 'Escape') onNo()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onNo])

  return (
    <div className="it-modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onNo() }}>
      <section className="it-modal" role="dialog" aria-modal="true" aria-labelledby="it-modal-title">
        <h2 id="it-modal-title">Manual Invoice Tagging</h2>
        <p>Have you completed the manual invoice tagging process?</p>
        <div className="it-modal__actions">
          <Button variant="secondary" onClick={onNo}>No</Button>
          <Button variant="primary" onClick={onYes}>Yes</Button>
        </div>
      </section>
    </div>
  )
}

export default function InvoiceTaggingPage() {
  const { user } = useAuth()
  const requestId = useRef(0)
  const assignments = useMemo(() => assignedSelectionsFor(user), [user])
  const clientOptions = useMemo(() => Array.from(new Set(assignments.map(item => item.clientName)))
    .map(clientName => ({ value: clientName, label: clientName })), [assignments])

  const [clientName, setClientName] = useState('')
  const [tradingCompany, setTradingCompany] = useState('')
  const [companyOptions, setCompanyOptions] = useState([])
  const [loadingCompanies, setLoadingCompanies] = useState(false)
  const [lookupError, setLookupError] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [dateError, setDateError] = useState('')
  const [submittedSummary, setSubmittedSummary] = useState(null)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [processedPairs, setProcessedPairs] = useState(() => new Set())

  useEffect(() => {
    if (!clientName && clientOptions.length) setClientName(clientOptions[0].value)
    if (!clientOptions.length) {
      setClientName('')
      setTradingCompany('')
      setCompanyOptions([])
    }
  }, [clientName, clientOptions])

  useEffect(() => {
    const currentRequest = ++requestId.current
    setLookupError('')
    setTradingCompany('')
    setCompanyOptions([])

    if (!clientName) {
      setLoadingCompanies(false)
      return undefined
    }

    const authorizedNames = assignments
      .filter(item => normalizeName(item.clientName) === normalizeName(clientName))
      .map(item => item.tradingCompanyName)
    const authorizedSet = new Set(authorizedNames.map(normalizeName))

    if (!authorizedSet.size) {
      setLoadingCompanies(false)
      return undefined
    }

    let active = true
    setLoadingCompanies(true)
    getTradingCompaniesApi(clientName)
      .then(response => {
        if (!active || requestId.current !== currentRequest) return
        const returnedNames = new Set((response.data.data || [])
          .map(company => typeof company === 'string' ? company : company?.tradingCompany)
          .filter(Boolean)
          .map(normalizeName))
        const options = Array.from(new Set(authorizedNames.filter(name => returnedNames.has(normalizeName(name)))))
          .map(name => ({ value: name, label: name }))
        setCompanyOptions(options)
        setTradingCompany(options[0]?.value || '')
      })
      .catch(error => {
        if (!active || requestId.current !== currentRequest) return
        setLookupError(error.response?.data?.message || 'Unable to load your assigned trading companies.')
      })
      .finally(() => {
        if (active && requestId.current === currentRequest) setLoadingCompanies(false)
      })

    return () => { active = false }
  }, [clientName, assignments])

  const pairKey = `${normalizeName(clientName)}\u0000${normalizeName(tradingCompany)}`
  const selectedIndex = assignments.findIndex(item =>
    normalizeName(item.clientName) === normalizeName(clientName) &&
    normalizeName(item.tradingCompanyName) === normalizeName(tradingCompany)
  )
  const counts = selectedIndex < 0
    ? null
    : selectedIndex < SAMPLE_COUNTS.length
      ? SAMPLE_COUNTS[selectedIndex]
      : { received: 120 + (selectedIndex - 3) * 20, automation: 90 + (selectedIndex - 3) * 15 }
  const isManuallyProcessed = Boolean(submittedSummary && processedPairs.has(submittedSummary.pairKey))

  function handleFromDateChange(value) {
    if (value && toDate && value > toDate) {
      setDateError('From Date cannot be later than To Date.')
      return
    }
    setDateError('')
    setFromDate(value)
  }

  function handleToDateChange(value) {
    if (value && fromDate && value < fromDate) {
      setDateError('To Date cannot be earlier than From Date.')
      return
    }
    setDateError('')
    setToDate(value)
  }

  function confirmManualProcessing() {
    if (submittedSummary) {
      setProcessedPairs(previous => new Set(previous).add(submittedSummary.pairKey))
    }
    setShowConfirmation(false)
  }

  function handleSubmit() {
    if (!clientName || !tradingCompany || !fromDate || !toDate || dateError || !counts) return
    setSubmittedSummary({
      clientName,
      tradingCompany,
      fromDate,
      toDate,
      pairKey,
      counts,
    })
  }

  const clientPlaceholder = clientOptions.length ? '— Select Client —' : 'No clients assigned.'
  const companyPlaceholder = loadingCompanies
    ? 'Loading trading companies…'
    : companyOptions.length
      ? '— Select Trading Company —'
      : 'No trading companies assigned.'

  return (
    <AppLayout>
      <main className="it-page">
        <header className="it-page__header">
          <h1 className="it-page__title">Invoice Tagging</h1>
          <div className="it-page__access-filters">
            <SelectField
              id="it-client"
              label="Client Name"
              value={clientName}
              onChange={event => setClientName(event.target.value)}
              options={clientOptions}
              placeholder={clientPlaceholder}
              disabled={!clientOptions.length}
            />
            <SelectField
              id="it-trading-company"
              label="Trading Company"
              value={tradingCompany}
              onChange={event => setTradingCompany(event.target.value)}
              options={companyOptions}
              placeholder={companyPlaceholder}
              disabled={!companyOptions.length || loadingCompanies}
            />
          </div>
        </header>

        {lookupError && <AlertMessage type="error" message={lookupError} />}

        {!clientOptions.length ? (
          <section className="it-empty" role="status">No clients are assigned to your account.</section>
        ) : clientName && !loadingCompanies && !lookupError && !companyOptions.length ? (
          <section className="it-empty" role="status">No trading companies are assigned to this client.</section>
        ) : null}

        <section className="it-date-panel" aria-label="Invoice tagging date filters">
          <div className="it-date-panel__heading">
            <h2>Date Filters</h2>
            {(fromDate || toDate) && (
              <button type="button" className="it-date-clear" onClick={() => { setFromDate(''); setToDate(''); setDateError('') }}>
                Clear dates
              </button>
            )}
          </div>
          <div className="it-date-fields">
            <label className="it-date-field" htmlFor="it-from-date">
              <span>From Date</span>
              <input id="it-from-date" type="date" value={fromDate} max={toDate || undefined} onChange={event => handleFromDateChange(event.target.value)} />
            </label>
            <label className="it-date-field" htmlFor="it-to-date">
              <span>To Date</span>
              <input id="it-to-date" type="date" value={toDate} min={fromDate || undefined} onChange={event => handleToDateChange(event.target.value)} />
            </label>
            <div className="it-submit-wrap">
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={!clientName || !tradingCompany || !fromDate || !toDate || !!dateError || loadingCompanies || !counts}
              >
                Submit
              </Button>
            </div>
          </div>
          {dateError && <p className="it-date-error" role="alert">{dateError}</p>}
        </section>

        {submittedSummary && <section className="it-summary" aria-labelledby="it-summary-title">
          <div className="it-summary__heading">
            <div>
              <h2 id="it-summary-title">Invoice Tagging Summary</h2>
              <p>{submittedSummary.clientName} · {submittedSummary.tradingCompany}</p>
            </div>
          </div>
          <div className="it-table-wrap">
            <table className="it-table">
              <thead>
                <tr>
                  <th scope="col">Invoice Received</th>
                  <th scope="col">Automation Run</th>
                  <th scope="col">Pending Invoice to Process</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="it-table__number">{submittedSummary.counts.received}</td>
                  <td className="it-table__number">{submittedSummary.counts.automation}</td>
                  <td className="it-table__number">{submittedSummary.counts.received - submittedSummary.counts.automation}</td>
                  <td>
                    {isManuallyProcessed ? (
                      <span className="it-status-done">Manually Processed</span>
                    ) : (
                      <button
                        type="button"
                        className="it-manual-action"
                        onClick={() => setShowConfirmation(true)}
                        disabled={!submittedSummary.tradingCompany}
                      >
                        Click Here Once You Processed Manually
                      </button>
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="it-sample-note">Invoice counts shown are sample values for UI demonstration.</p>
        </section>}
      </main>

      {showConfirmation && (
        <ManualConfirmation
          onNo={() => setShowConfirmation(false)}
          onYes={confirmManualProcessing}
        />
      )}
    </AppLayout>
  )
}
