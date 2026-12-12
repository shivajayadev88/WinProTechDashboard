import React from 'react'
import './SelectField.css'

/**
 * Reusable accessible select / dropdown component.
 */
export default function SelectField({
  id,
  label,
  value,
  onChange,
  options = [],         // [{ value, label }]
  placeholder,
  error,
  disabled = false,
  required = false,
}) {
  return (
    <div className={`select-field${error ? ' select-field--error' : ''}`}>
      <label htmlFor={id} className="select-field__label">
        {label}
        {required && <span className="select-field__required" aria-hidden="true"> *</span>}
      </label>

      <div className="select-field__wrapper">
        <select
          id={id}
          name={id}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className="select-field__select"
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <span className="select-field__arrow" aria-hidden="true">▾</span>
      </div>

      {error && (
        <p id={`${id}-error`} className="select-field__error" role="alert">
          ⚠ {error}
        </p>
      )}
    </div>
  )
}
