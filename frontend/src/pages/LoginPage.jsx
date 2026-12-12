import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { loginApi } from '../api/authApi.js'
import InputField from '../components/InputField.jsx'
import Button from '../components/Button.jsx'
import AlertMessage from '../components/AlertMessage.jsx'
import './LoginPage.css'

// ── Winprotech company logo — real PNG asset ──────────────────────────────────
export function WinProTechLogo({ className = 'login-logo__icon' }) {
  return (
    <img
      src="/winprotech-logo.png"
      alt="Winprotech Logo"
      className={className}
      draggable="false"
    />
  )
}

// ── Show/Hide password eye icon ───────────────────────────────────────────────
export function EyeIcon({ visible }) {
  return visible ? (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  ) : (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  )
}

// ── Illustration panel (left side) ───────────────────────────────────────────
export function LoginIllustration() {
  return (
    <div className="login-panel__illustration" aria-hidden="true">

      {/* ── Logo at top of left panel ── */}
      <div className="illustration-logo">
        <WinProTechLogo className="illustration-logo__svg" />
      </div>

      <div className="illustration-blob" />

      {/* ── Cute 3D-style floating bot — panel-matched colors ── */}
      <svg className="illustration-figure" viewBox="0 0 240 250" xmlns="http://www.w3.org/2000/svg">
        <defs>
          {/* Shell — soft warm white/pearl, like the reference bot */}
          <radialGradient id="shellG" cx="36%" cy="30%" r="68%">
            <stop offset="0%"   stopColor="#f4f7fb"/>
            <stop offset="55%"  stopColor="#dce8f5"/>
            <stop offset="100%" stopColor="#b8ccde"/>
          </radialGradient>
          {/* Shell dark side — for 3-D depth */}
          <radialGradient id="shellDark" cx="70%" cy="70%" r="55%">
            <stop offset="0%"   stopColor="#c8d9ed"/>
            <stop offset="100%" stopColor="#9ab4cc"/>
          </radialGradient>
          {/* Visor — deep blue glow */}
          <radialGradient id="visorG" cx="50%" cy="38%" r="62%">
            <stop offset="0%"   stopColor="#72c4f8"/>
            <stop offset="40%"  stopColor="#1a6fcc"/>
            <stop offset="100%" stopColor="#0b2d6e"/>
          </radialGradient>
          {/* Eye arcs — bright white-blue glow */}
          <radialGradient id="eyeG" cx="50%" cy="70%" r="60%">
            <stop offset="0%"   stopColor="#ffffff"/>
            <stop offset="60%"  stopColor="#a8dfff"/>
            <stop offset="100%" stopColor="#4ab0f0"/>
          </radialGradient>
          {/* Chest / ear fins — Winprotech orange accent */}
          <radialGradient id="accentG" cx="38%" cy="32%" r="62%">
            <stop offset="0%"   stopColor="#f5a05a"/>
            <stop offset="100%" stopColor="#c9521a"/>
          </radialGradient>
          {/* Panel-teal fin (muted to match left panel blue) */}
          <radialGradient id="finG" cx="36%" cy="28%" r="65%">
            <stop offset="0%"   stopColor="#8ec8e8"/>
            <stop offset="100%" stopColor="#4a8ab8"/>
          </radialGradient>
          {/* Visor glow blur */}
          <filter id="vGlow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="5" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          {/* 3-D drop shadow */}
          <filter id="dShadow">
            <feDropShadow dx="2" dy="6" stdDeviation="7" floodColor="#6a8faf" floodOpacity="0.28"/>
          </filter>
          {/* Floating shadow */}
          <radialGradient id="fShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%"   stopColor="#7a9cbd" stopOpacity="0.4"/>
            <stop offset="100%" stopColor="#7a9cbd" stopOpacity="0"/>
          </radialGradient>
        </defs>

        {/* ── Ground shadow ── */}
        <ellipse cx="120" cy="245" rx="60" ry="8" fill="url(#fShadow)"/>

        {/* ══════════════════════
            EAR FINS (behind head)
        ══════════════════════ */}
        {/* Left fin */}
        <ellipse cx="58" cy="86" rx="13" ry="24"
          fill="url(#finG)" filter="url(#dShadow)"
          transform="rotate(-18 58 86)"/>
        <ellipse cx="58" cy="86" rx="8" ry="16"
          fill="#c8dcea" transform="rotate(-18 58 86)"/>

        {/* Right fin */}
        <ellipse cx="182" cy="86" rx="13" ry="24"
          fill="url(#finG)" filter="url(#dShadow)"
          transform="rotate(18 182 86)"/>
        <ellipse cx="182" cy="86" rx="8" ry="16"
          fill="#c8dcea" transform="rotate(18 182 86)"/>

        {/* ══════════════════════
            HEAD — large round blob
        ══════════════════════ */}
        <ellipse cx="120" cy="98" rx="70" ry="66"
          fill="url(#shellG)" filter="url(#dShadow)"/>

        {/* Top dome bump */}
        <ellipse cx="120" cy="36" rx="20" ry="16" fill="url(#shellG)" filter="url(#dShadow)"/>
        <ellipse cx="120" cy="36" rx="13" ry="10" fill="#dce8f5"/>

        {/* Head sheen — top-left highlight for 3-D roundness */}
        <ellipse cx="92" cy="65" rx="28" ry="20"
          fill="#ffffff" opacity="0.32"
          transform="rotate(-22 92 65)"/>

        {/* ── Visor face ── */}
        <rect x="68" y="72" width="104" height="64" rx="32"
          fill="url(#visorG)" filter="url(#vGlow)"/>
        {/* Visor top gloss */}
        <ellipse cx="103" cy="83" rx="30" ry="12"
          fill="#ffffff" opacity="0.20"
          transform="rotate(-12 103 83)"/>

        {/* Left eye arc — happy squint */}
        <path d="M81 100 Q96 83 111 100"
          fill="none" stroke="url(#eyeG)" strokeWidth="8"
          strokeLinecap="round" filter="url(#vGlow)"/>
        <path d="M81 100 Q96 83 111 100"
          fill="none" stroke="#ffffff" strokeWidth="4.5"
          strokeLinecap="round" opacity="0.95"/>

        {/* Right eye arc */}
        <path d="M129 100 Q144 83 159 100"
          fill="none" stroke="url(#eyeG)" strokeWidth="8"
          strokeLinecap="round" filter="url(#vGlow)"/>
        <path d="M129 100 Q144 83 159 100"
          fill="none" stroke="#ffffff" strokeWidth="4.5"
          strokeLinecap="round" opacity="0.95"/>

        {/* Side ear nubs */}
        <circle cx="51"  cy="106" r="10" fill="url(#shellG)" filter="url(#dShadow)"/>
        <circle cx="51"  cy="106" r="6"  fill="#bdd0e4"/>
        <circle cx="189" cy="106" r="10" fill="url(#shellG)" filter="url(#dShadow)"/>
        <circle cx="189" cy="106" r="6"  fill="#bdd0e4"/>

        {/* ══════════════════════
            BODY
        ══════════════════════ */}
        <ellipse cx="120" cy="190" rx="60" ry="54"
          fill="url(#shellG)" filter="url(#dShadow)"/>
        {/* Body sheen */}
        <ellipse cx="100" cy="166" rx="26" ry="16"
          fill="#ffffff" opacity="0.24"
          transform="rotate(-18 100 166)"/>

        {/* Neck connector */}
        <rect x="107" y="158" width="26" height="14" rx="7" fill="#c8d9ed"/>

        {/* Chest patch — orange Winprotech accent */}
        <rect x="96" y="176" width="48" height="38" rx="18"
          fill="url(#accentG)" filter="url(#dShadow)"/>
        <rect x="101" y="181" width="38" height="28" rx="14"
          fill="#e8783a" opacity="0.55"/>
        {/* Chest shine */}
        <ellipse cx="111" cy="187" rx="12" ry="7"
          fill="#ffffff" opacity="0.28"
          transform="rotate(-18 111 187)"/>

        {/* Belt seam */}
        <rect x="78" y="160" width="84" height="4" rx="2" fill="#aac0d6" opacity="0.55"/>

        {/* ══════════════════════
            ARMS — stubby, floating
        ══════════════════════ */}
        {/* Left arm — raised */}
        <ellipse cx="50" cy="170" rx="20" ry="32"
          fill="url(#shellG)" filter="url(#dShadow)"
          transform="rotate(28 50 170)"/>
        <ellipse cx="50" cy="170" rx="13" ry="22"
          fill="#dce8f5" transform="rotate(28 50 170)"/>
        {/* Left hand */}
        <circle cx="33"  cy="150" r="15" fill="url(#shellG)" filter="url(#dShadow)"/>
        <circle cx="33"  cy="150" r="10" fill="#dce8f5"/>

        {/* Right arm — relaxed down */}
        <ellipse cx="190" cy="174" rx="20" ry="30"
          fill="url(#shellG)" filter="url(#dShadow)"
          transform="rotate(-22 190 174)"/>
        <ellipse cx="190" cy="174" rx="13" ry="21"
          fill="#dce8f5" transform="rotate(-22 190 174)"/>
        {/* Right hand */}
        <circle cx="205" cy="154" r="14" fill="url(#shellG)" filter="url(#dShadow)"/>
        <circle cx="205" cy="154" r="9"  fill="#dce8f5"/>

        {/* ══════════════════════
            CHAT BUBBLES
        ══════════════════════ */}
        {/* Left bubble */}
        <rect x="2" y="56" width="54" height="30" rx="12"
          fill="#ffffff" opacity="0.78"/>
        <polygon points="16,86 8,96 26,86" fill="#ffffff" opacity="0.78"/>
        <rect x="10" y="64" width="32" height="4" rx="2" fill="#4a88b8" opacity="0.65"/>
        <rect x="10" y="72" width="22" height="4" rx="2" fill="#c9521a" opacity="0.55"/>

        {/* Right bubble */}
        <rect x="184" y="44" width="54" height="30" rx="12"
          fill="#ffffff" opacity="0.78"/>
        <polygon points="224,74 232,84 214,74" fill="#ffffff" opacity="0.78"/>
        <rect x="192" y="52" width="30" height="4" rx="2" fill="#4a88b8" opacity="0.65"/>
        <rect x="192" y="60" width="20" height="4" rx="2" fill="#c9521a" opacity="0.55"/>

        {/* Sparkles */}
        <circle cx="168" cy="36" r="3.5" fill="#c9521a" opacity="0.5"/>
        <circle cx="160" cy="28" r="2"   fill="#7ab8d8" opacity="0.65"/>
        <circle cx="76"  cy="30" r="2.5" fill="#c9521a" opacity="0.42"/>
        <circle cx="68"  cy="38" r="1.8" fill="#7ab8d8" opacity="0.58"/>
      </svg>

      <div className="illustration-text">
        <h2 className="illustration-text__heading">WELCOME</h2>
        <p className="illustration-text__body">
          A powerful automation dashboard that streamlines your workflow and boosts team productivity.
        </p>
      </div>
    </div>
  )
}

// ── Main LoginPage component ──────────────────────────────────────────────────
export default function LoginPage() {
  const navigate        = useNavigate()
  const { user, login } = useAuth()

  // Form fields — email replaces username per backend requirement
  const [email,       setEmail]       = useState('')
  const [password,    setPassword]    = useState('')
  const [showPass,    setShowPass]    = useState(false)
  const [loading,     setLoading]     = useState(false)
  const [globalError, setGlobalError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  const emailRef = useRef(null)

  // Redirect if already authenticated
  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true })
  }, [user, navigate])

  // Auto-focus email field on mount
  useEffect(() => {
    emailRef.current?.focus()
  }, [])

  // ── Client-side validation ────────────────────────────────────────────────
  function validate() {
    const errs = {}
    if (!email.trim()) {
      errs.email = 'Email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Please enter a valid email address.'
    }
    if (!password) {
      errs.password = 'Password is required.'
    }
    return errs
  }

  // ── Submit handler ────────────────────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault()
    setGlobalError('')
    setFieldErrors({})

    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs)
      return
    }

    setLoading(true)
    try {
      const res = await loginApi(email.trim().toLowerCase(), password)
      login(res.data.data)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      if (err.isNetworkError) {
        setGlobalError('Unable to reach the server. Please check that the backend is running on port 8081.')
      } else if (err.response) {
        const status = err.response.status
        const msg    = err.response.data?.message

        if (status === 401) {
          // 401 is always an auth failure — use the exact required message for
          // bad credentials, pass through backend message for account-status cases.
          const isAccountStatus =
            msg && (msg.toLowerCase().includes('inactive') || msg.toLowerCase().includes('on hold'))
          setGlobalError(
            isAccountStatus
              ? msg
              : 'Invalid email or password. Please check your credentials and try again.'
          )
        } else if (status === 400) {
          const backendErrors = err.response.data?.errors || {}
          if (Object.keys(backendErrors).length > 0) {
            const mapped = {}
            if (backendErrors.email)    mapped.email    = backendErrors.email
            if (backendErrors.password) mapped.password = backendErrors.password
            setFieldErrors(mapped)
          } else {
            setGlobalError(msg || 'Invalid request. Please check your input.')
          }
        } else if (status === 429) {
          setGlobalError('Too many login attempts. Please wait a moment and try again.')
        } else {
          // Unexpected server error (5xx etc.) — never shown for auth failures
          setGlobalError('An unexpected error occurred. Please try again later.')
        }
      } else {
        setGlobalError('Something went wrong. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="login-page">
      <div className="login-card">

        {/* ── Left panel — illustration ── */}
        <LoginIllustration />

        {/* ── Right panel — form ── */}
        <div className="login-panel__form">

          {/* Logo (visible on mobile only — left panel shows it on desktop) */}
          <div className="login-panel__logo-mobile">
            <WinProTechLogo />
          </div>

          <div className="login-form-header">
            <h1 className="login-form-header__title">Login</h1>
            <p className="login-form-header__subtitle">
              Sign in to WinProTech Automation Dashboard
            </p>
          </div>

          <form
            className="login-form"
            onSubmit={handleSubmit}
            noValidate
            aria-label="Login form"
          >
            {/* Email field */}
            <InputField
              id="email"
              label="Email ID"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (fieldErrors.email) setFieldErrors(p => ({ ...p, email: '' }))
                if (globalError) setGlobalError('')
              }}
              placeholder="Enter your email address"
              error={fieldErrors.email}
              disabled={loading}
              autoComplete="email"
              required
              inputRef={emailRef}
            />

            {/* Password field */}
            <InputField
              id="password"
              label="Password"
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (fieldErrors.password) setFieldErrors(p => ({ ...p, password: '' }))
                if (globalError) setGlobalError('')
              }}
              placeholder="Enter your password"
              error={fieldErrors.password}
              disabled={loading}
              autoComplete="current-password"
              required
              suffix={
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPass(v => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  tabIndex={0}
                  disabled={loading}
                >
                  <EyeIcon visible={showPass} />
                </button>
              }
            />

            <div className="login-form__utility-link">
              <Link className="auth-link" to="/reset-password">Reset Password</Link>
            </div>

            {/* Auth error — shown below password field, above submit button */}
            {globalError && (
              <AlertMessage type="error" message={globalError} />
            )}

            <Button
              type="submit"
              variant="primary"
              fullWidth
              loading={loading}
              disabled={loading}
            >
              SIGN IN
            </Button>
          </form>

          <p className="login-panel__footer">
            &copy; {new Date().getFullYear()} WinProTech. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
}
