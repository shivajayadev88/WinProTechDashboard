import React from 'react'
import { useNavigate } from 'react-router-dom'
import AppLayout from '../components/AppLayout.jsx'
import './DashboardPage.css'

// ── Icons ─────────────────────────────────────────────────────────────────────
function TagIcon()         { return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg> }
function ApprovalIcon()    { return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> }
function SupplierOnbIcon() { return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg> }
function PostingIcon()     { return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg> }
function ReportIcon()      { return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg> }
function ArrowRight()      { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg> }

// ── Module cards ──────────────────────────────────────────────────────────────
// Order: 1 Invoice Tagging, 2 Approval Validation, 3 Supplier Onboarding,
//        4 Posting to Twinfield, 5 Generate Report.
const MODULE_CARDS = [
  {
    num: 1,
    title: 'Invoice Tagging',
    desc: 'Retrieve the invoice from Basecone and perform the required invoice tagging and coding.',
    icon: TagIcon,
    iconColor: '#4a90d9',
    accent: '#4a90d9',
    details: {
      checks: [
        { ok: true, label: 'View tagged invoices' },
        { ok: true, label: 'Check status and approvals' },
      ],
    },
    link: { label: 'Go to Invoice Tagging', path: '/invoice-tagging' },
  },
  {
    num: 2,
    title: 'Approval Validation',
    desc: 'Check the invoice approval status in Basecone. Once approved, perform the required Basecone operations and book the invoice.',
    icon: ApprovalIcon,
    iconColor: '#27ae60',
    accent: '#27ae60',
    details: { flow2: true },
    link: { label: 'Go to Approval Validation', path: '/approval-validation' },
  },
  {
    num: 3,
    title: 'Supplier Onboarding',
    desc: 'Upload the supplier details in the required document format and initiate the onboarding process. The process logs into Twinfield and creates the supplier record.',
    icon: SupplierOnbIcon,
    iconColor: '#e67e22',
    accent: '#e67e22',
    details: { flow: ['Upload', 'Validate', 'Create'] },
    link: { label: 'Go to Supplier Onboarding', path: '/supplier-validation' },
  },
  {
    num: 4,
    title: 'Posting to Twinfield',
    desc: 'Navigate to Twinfield, verify the approved invoice, and post the invoice.',
    icon: PostingIcon,
    iconColor: '#16a085',
    accent: '#16a085',
    details: { flow: ['Verify', 'Post Invoice'] },
    link: { label: 'Go to Posting in Twinfield', path: '/posting-twinfield' },
  },
  {
    num: 5,
    title: 'Generate Report',
    desc: 'Export the required data from Twinfield and prepare Aged Creditors Report and BACS Creditors Report using predefined Excel formulas.',
    icon: ReportIcon,
    iconColor: '#c0392b',
    accent: '#c0392b',
    details: {
      bullets: ['Aged Report', 'BACS Report'],
      actionLabel: 'Generate Reports',
    },
    link: { label: 'Go to Report Generation', path: '/reports/aged' },
  },
]

// ── Module card inner detail renderer ────────────────────────────────────────
function CardDetail({ details, accent }) {
  if (!details) return null

  if (details.checks) {
    return (
      <div className="card-detail">
        {details.checks.map((c, i) => (
          <div key={i} className={`card-check ${c.ok ? 'card-check--ok' : 'card-check--no'}`}>
            <span className="card-check__icon">{c.ok ? '✓' : '✕'}</span>
            <span>{c.label}</span>
          </div>
        ))}
      </div>
    )
  }

  if (details.flow) {
    return (
      <div className="card-detail card-detail--flow">
        {details.flow.map((s, i) => (
          <React.Fragment key={i}>
            <span className="card-flow__step" style={{ background: `${accent}18`, color: accent }}>{s}</span>
            {i < details.flow.length - 1 && <span className="card-flow__arrow" aria-hidden="true">→</span>}
          </React.Fragment>
        ))}
      </div>
    )
  }

  if (details.flow2) {
    return (
      <div className="card-detail card-detail--flow">
        <span className="card-flow__step" style={{ background: `${accent}18`, color: accent }}>Approval</span>
        <span className="card-flow__arrow" aria-hidden="true">→</span>
        <span className="card-flow__step" style={{ background: `${accent}18`, color: accent }}>Basecone Operations</span>
        <br className="card-flow__br"/>
        <span className="card-flow__arrow card-flow__arrow--indent" aria-hidden="true">→</span>
        <span className="card-flow__step" style={{ background: `${accent}18`, color: accent }}>Book Invoice</span>
      </div>
    )
  }

  if (details.bullets) {
    return (
      <div className="card-detail card-detail--bullets">
        {details.actionLabel && (
          <div className="card-action-chip" style={{ borderColor: `${accent}44`, color: accent, background: `${accent}0f` }}>
            <ReportIcon />
            <span>{details.actionLabel}</span>
          </div>
        )}
        <ul className="card-detail__bullets">
          {details.bullets.map((b, i) => <li key={i}>{b}</li>)}
        </ul>
      </div>
    )
  }

  return null
}

// ── Module card ───────────────────────────────────────────────────────────────
function ModuleCard({ card, onNavigate }) {
  const IconComponent = card.icon
  return (
    <div className="module-card">
      <div className="module-card__header">
        <div className="module-card__num" style={{ color: card.iconColor }}>{card.num}</div>
        <div className="module-card__icon" style={{ background: `${card.iconColor}18`, color: card.iconColor }}>
          <IconComponent />
        </div>
      </div>

      <h3 className="module-card__title" title={card.desc}>{card.title}</h3>

      <CardDetail details={card.details} accent={card.accent} />

      <button
        className="module-card__link"
        style={{ color: card.accent }}
        onClick={() => onNavigate(card.link.path)}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill={card.accent} style={{flexShrink:0}} aria-hidden="true">
          <circle cx="12" cy="12" r="10"/>
          <polyline points="12 8 16 12 12 16" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round"/>
          <line x1="8" y1="12" x2="16" y2="12" stroke="#fff" strokeWidth="2" strokeLinecap="round"/>
        </svg>
        {card.link.label}
        <span className="module-card__link-arrow"><ArrowRight /></span>
      </button>
    </div>
  )
}

// ── Main DashboardPage ────────────────────────────────────────────────────────
export default function DashboardPage() {
  const navigate = useNavigate()

  return (
    <AppLayout>
      <div className="dash-page">

        {/* ── Page header ── */}
        <div className="dash-page__header">
          <h1 className="dash-page__title">WinProTech Account Processing Automation</h1>
          <p className="dash-page__subtitle">
            End-to-end automated workflow for invoice processing, supplier management, posting and reconciliation.
          </p>
        </div>

        {/* ── Module cards grid ── */}
        <section className="dash-grid" aria-label="Automation modules">
          {MODULE_CARDS.map(card => (
            <ModuleCard key={card.num} card={card} onNavigate={navigate} />
          ))}
        </section>

      </div>
    </AppLayout>
  )
}
