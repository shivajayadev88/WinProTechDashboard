import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import './AppLayout.css'

// ── WinProTech Logo SVG ───────────────────────────────────────────────────────
function SidebarLogo() {
  return (
    <svg className="app-logo__svg" viewBox="0 0 220 52" xmlns="http://www.w3.org/2000/svg" aria-label="WinProTech">
      {/* Spinner icon */}
      <path d="M18,4 C26,4 32,9 34,17 C30,13 24,11 18,12 C13,12 9,15 7,19 C6,14 9,4 18,4 Z" fill="#e8621a"/>
      <path d="M34,17 C37,23 35,31 29,36 C29,31 26,26 22,24 C18,22 13,22 10,24 C12,18 21,9 34,17 Z" fill="#e8621a"/>
      <path d="M29,36 C23,41 14,42 8,38 C13,35 16,30 16,25 C16,20 13,17 10,16 C5,19 4,29 8,38 C2,34 0,25 7,19 C9,15 13,12 18,12 C24,11 30,13 34,17 C35,31 23,41 29,36 Z" fill="#e8621a"/>
      <circle cx="18" cy="22" r="7" fill="#ffffff"/>
      <circle cx="18" cy="22" r="5.5" fill="#1a1208"/>
      <text x="17" y="25.5" fontFamily="Arial Black,Arial,sans-serif" fontSize="5" fontWeight="900" fill="#ffffff" letterSpacing="-0.3">WT</text>
      {/* Wordmark */}
      <text x="44" y="22" fontFamily="Georgia,'Times New Roman',serif" fontSize="15" fontWeight="700" fontStyle="italic" fill="#e8621a">Winprotech</text>
      <text x="44" y="34" fontFamily="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" fontSize="7.5" fontWeight="500" fill="rgba(255,255,255,0.6)" letterSpacing="0.3">Account Processing</text>
    </svg>
  )
}

// ── Navigation structure ──────────────────────────────────────────────────────
// icon uses simple unicode / emoji consistent with reference screenshot style
const NAV_ITEMS = [
  { id: 'dashboard',   label: 'Dashboard',                    path: '/dashboard', icon: DashboardIcon },
  { id: 'invoice',     label: 'Invoice Tagging',              path: '/invoice-tagging', icon: InvoiceIcon, description: 'Retrieve the invoice from Basecone and perform the required invoice tagging and coding.' },
  { id: 'approval',    label: 'Approval Validation',          path: '/approval-validation', icon: ApprovalIcon, description: 'Check the invoice approval status in Basecone. Once approved, perform the required Basecone operations and book the invoice.' },
  { id: 'supplier',    label: 'Supplier Validation Onboarding', path: '/supplier-validation', icon: SupplierIcon, description: 'Upload the supplier details in the required document format and initiate the onboarding process. The process logs into Twinfield and creates the supplier record.' },
  { id: 'posting',     label: 'Posting to Twinfield',         path: '/posting-twinfield', icon: PostingIcon, description: 'Navigate to Twinfield, verify the approved invoice, and post the invoice.' },
  {
    id: 'reports',
    label: 'Generate Report',
    icon: ReportIcon,
    description: 'Export the required data from Twinfield and prepare Aged Creditors Report and BACS Creditors Report using predefined Excel formulas.',
    children: [
      { id: 'aged',  label: 'Aged Report',  path: '/reports/aged' },
      { id: 'bacs',  label: 'BACS Report',  path: '/reports/bacs' },
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: SettingsIcon,
    adminOnly: true,
    children: [
      { id: 'create-user', label: 'Create New User', path: '/settings/create-user' },
      { id: 'view-users',  label: 'View All Users',  path: '/settings/users' },
    ],
  },
]

// ── Icon components ───────────────────────────────────────────────────────────
function DashboardIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
      <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
    </svg>
  )
}
function InvoiceIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
      <line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/>
    </svg>
  )
}
function ApprovalIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
      <polyline points="22 4 12 14.01 9 11.01"/>
    </svg>
  )
}
function SupplierIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  )
}
function PostingIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
    </svg>
  )
}
function ReportIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="20" x2="18" y2="10"/>
      <line x1="12" y1="20" x2="12" y2="4"/>
      <line x1="6"  y1="20" x2="6"  y2="14"/>
    </svg>
  )
}
function SettingsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
  )
}
function ChevronIcon({ open }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  )
}
function BellIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
      <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
    </svg>
  )
}
function MenuIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="3" y1="6"  x2="21" y2="6"/>
      <line x1="3" y1="12" x2="21" y2="12"/>
      <line x1="3" y1="18" x2="21" y2="18"/>
    </svg>
  )
}
function ChevronDownSmall() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  )
}

// ── Single nav item (possibly with children) ──────────────────────────────────
function NavItem({ item, currentPath, onNavigate, isAdmin }) {
  const hasChildren = Array.isArray(item.children) && item.children.length > 0
  const isChildActive = hasChildren && item.children.some(c => currentPath === c.path)
  const isActive = currentPath === item.path || isChildActive

  const [open, setOpen] = useState(isChildActive)

  // Skip admin-only items for non-admins
  if (item.adminOnly && !isAdmin) return null

  const IconComponent = item.icon

  if (hasChildren) {
    return (
      <div className="nav-group">
        <button
          className={`nav-item nav-item--parent ${isActive ? 'nav-item--active' : ''}`}
          onClick={() => setOpen(v => !v)}
          aria-expanded={open}
          title={item.description}
        >
          <span className="nav-item__icon"><IconComponent /></span>
          <span className="nav-item__label">{item.label}</span>
          <span className="nav-item__chevron"><ChevronIcon open={open} /></span>
        </button>
        {open && (
          <div className="nav-group__children">
            {item.children.map(child => (
              <button
                key={child.id}
                className={`nav-item nav-item--child ${currentPath === child.path ? 'nav-item--active' : ''}`}
                onClick={() => onNavigate(child.path)}
              >
                <span className="nav-item__child-dot" aria-hidden="true"/>
                <span className="nav-item__label">{child.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <button
      className={`nav-item ${isActive ? 'nav-item--active' : ''}`}
      onClick={() => onNavigate(item.path)}
      title={item.description}
    >
      <span className="nav-item__icon"><IconComponent /></span>
      <span className="nav-item__label">{item.label}</span>
    </button>
  )
}

// ── Main AppLayout ─────────────────────────────────────────────────────────────
export default function AppLayout({ children, pageTitle }) {
  const navigate       = useNavigate()
  const location       = useLocation()
  const { user, logout } = useAuth()

  const [sidebarOpen,  setSidebarOpen]  = useState(false)
  const [loggingOut,   setLoggingOut]   = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const normalizedRole = user?.role?.trim().toLowerCase()
  const isAdmin = normalizedRole === 'admin' || normalizedRole === 'level 25 - admin'
  const displayName  = user?.username || 'User'
  const initials     = displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  async function handleLogout() {
    setLoggingOut(true)
    setUserMenuOpen(false)
    await logout()
    navigate('/login', { replace: true })
  }

  function handleNavigate(path) {
    navigate(path)
    setSidebarOpen(false)
  }

  return (
    <div className={`app-layout ${sidebarOpen ? 'app-layout--sidebar-open' : ''}`}>

      {/* ── Sidebar ── */}
      <aside className={`app-sidebar ${sidebarOpen ? 'app-sidebar--open' : ''}`} aria-label="Main navigation">

        {/* Logo */}
        <div className="app-sidebar__logo">
          <button className="app-logo" onClick={() => handleNavigate('/dashboard')} aria-label="Go to Dashboard">
            <SidebarLogo />
          </button>
          <button className="app-sidebar__close-btn" onClick={() => setSidebarOpen(false)} aria-label="Close navigation">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        {/* Nav */}
        <nav className="app-sidebar__nav" aria-label="Application navigation">
          {NAV_ITEMS.map(item => (
            <NavItem
              key={item.id}
              item={item}
              currentPath={location.pathname}
              onNavigate={handleNavigate}
              isAdmin={isAdmin}
            />
          ))}
        </nav>

        {/* Bottom illustration / branding */}
        <div className="app-sidebar__bottom" aria-hidden="true">
          <div className="app-sidebar__bottom-art">
            <svg viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="80" cy="85" rx="55" ry="8" fill="rgba(232,98,26,0.12)"/>
              {/* Simple laptop illustration */}
              <rect x="30" y="30" width="100" height="62" rx="4" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5"/>
              <rect x="34" y="34" width="92" height="52" rx="2" fill="rgba(26,110,204,0.18)"/>
              {/* Screen content lines */}
              <rect x="40" y="42" width="40" height="3" rx="1.5" fill="rgba(232,98,26,0.55)"/>
              <rect x="40" y="49" width="60" height="2" rx="1" fill="rgba(255,255,255,0.25)"/>
              <rect x="40" y="54" width="50" height="2" rx="1" fill="rgba(255,255,255,0.18)"/>
              <rect x="40" y="59" width="55" height="2" rx="1" fill="rgba(255,255,255,0.18)"/>
              {/* Gear icon */}
              <circle cx="106" cy="56" r="10" fill="rgba(232,98,26,0.2)" stroke="rgba(232,98,26,0.5)" strokeWidth="1.5"/>
              <circle cx="106" cy="56" r="4" fill="none" stroke="rgba(232,98,26,0.7)" strokeWidth="1.5"/>
              {/* Keyboard */}
              <rect x="25" y="92" width="110" height="5" rx="2" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.1)" strokeWidth="1"/>
            </svg>
          </div>
          <p className="app-sidebar__tagline">Automating Today<br/>for a Smarter Tomorrow</p>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="app-overlay" onClick={() => setSidebarOpen(false)} aria-hidden="true"/>
      )}

      {/* ── Main area ── */}
      <div className="app-main">

        {/* Top bar */}
        <header className="app-topbar">
          <button
            className="app-topbar__menu-btn"
            onClick={() => setSidebarOpen(v => !v)}
            aria-label="Toggle navigation"
            aria-expanded={sidebarOpen}
          >
            <MenuIcon />
          </button>

          <div className="app-topbar__spacer" />

          {/* Bell */}
          <button className="app-topbar__icon-btn" aria-label="Notifications">
            <BellIcon />
          </button>

          <div className="app-topbar__divider" aria-hidden="true"/>

          {/* User menu */}
          <div className="app-topbar__user">
            <button
              className="app-topbar__user-btn"
              onClick={() => setUserMenuOpen(v => !v)}
              aria-haspopup="true"
              aria-expanded={userMenuOpen}
              aria-label="User menu"
            >
              <div className="app-topbar__avatar">{initials}</div>
              <span className="app-topbar__username">{displayName}</span>
              <ChevronDownSmall />
            </button>

            {userMenuOpen && (
              <>
                <div className="app-topbar__user-dropdown">
                  <div className="user-dropdown__header">
                    <div className="user-dropdown__avatar">{initials}</div>
                    <div>
                      <p className="user-dropdown__name">{displayName}</p>
                      <p className="user-dropdown__email">{user?.email}</p>
                      <span className="user-dropdown__role">{user?.role}</span>
                    </div>
                  </div>
                  <hr className="user-dropdown__divider"/>
                  <button
                    className="user-dropdown__item user-dropdown__item--logout"
                    onClick={handleLogout}
                    disabled={loggingOut}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                      <polyline points="16 17 21 12 16 7"/>
                      <line x1="21" y1="12" x2="9" y2="12"/>
                    </svg>
                    {loggingOut ? 'Signing out…' : 'Sign Out'}
                  </button>
                </div>
                {/* Click-away */}
                <div className="app-topbar__user-backdrop" onClick={() => setUserMenuOpen(false)} aria-hidden="true"/>
              </>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="app-content" id="main-content">
          {children}
        </main>

        {/* Footer */}
        <footer className="app-footer">
          <span>
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
              <circle cx="5" cy="5" r="4" fill="#38a169"/>
            </svg>
            System Ready
          </span>
          <span className="app-footer__right">© {new Date().getFullYear()} WinProTech · Account Processing Automation</span>
        </footer>
      </div>
    </div>
  )
}
