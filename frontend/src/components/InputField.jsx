import React from 'react'
import './InputField.css'

/**
 * Reusable accessible input field with optional suffix slot (for show/hide toggle).
 */
export default function InputField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  disabled = false,
  autoComplete,
  required = false,
  suffix,           // JSX element rendered at the right edge of the input
  inputRef,
}) {
  return (
    <div className={`input-field${error ? ' input-field--error' : ''}`}>
      <label htmlFor={id} className="input-field__label">
        {label}
        {required && <span className="input-field__required" aria-hidden="true"> *</span>}
      </label>

      <div className="input-field__wrapper">
        <input
          ref={inputRef}
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          required={required}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className="input-field__input"
        />
        {suffix && <div className="input-field__suffix">{suffix}</div>}
      </div>

      {error && (
        <p id={`${id}-error`} className="input-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
