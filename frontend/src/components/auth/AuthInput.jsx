import React, { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function AuthInput({
  id,
  label,
  type = 'text',
  icon: Icon,
  value,
  onChange,
  placeholder,
  required = false,
  autoFocus = false,
}) {
  const autoId = useId();
  const inputId = id || autoId;
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div>
      <label
        htmlFor={inputId}
        className="field-label"
        style={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: focused ? '#ddd6fe' : '#94a3b8',
          transition: 'color 0.2s ease',
          marginBottom: 6,
          display: 'block',
        }}
      >
        {label} {required && '*'}
      </label>
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          borderRadius: 12,
          background: focused ? 'rgba(255, 255, 255, 0.075)' : 'rgba(255, 255, 255, 0.045)',
          border: `1px solid ${focused ? '#8b5cf6' : 'rgba(255, 255, 255, 0.11)'}`,
          boxShadow: focused
            ? '0 0 0 3px rgba(139, 92, 246, 0.24), 0 0 18px rgba(139, 92, 246, 0.16)'
            : 'none',
          transition: 'background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease',
        }}
      >
        {Icon && (
          <Icon
            size={15}
            color={focused ? '#c4b5fd' : '#64748b'}
            style={{ marginLeft: 13, flexShrink: 0, transition: 'color 0.2s ease' }}
          />
        )}
        <input
          id={inputId}
          type={inputType}
          required={required}
          autoFocus={autoFocus}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          style={{
            width: '100%',
            padding: '11.5px 12px',
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: '#f8fafc',
            fontSize: 13.5,
          }}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            style={{
              background: 'none',
              border: 'none',
              color: focused ? '#cbd5e1' : '#94a3b8',
              cursor: 'pointer',
              padding: '6px 12px',
              borderRadius: 8,
              display: 'grid',
              placeItems: 'center',
              transition: 'color 0.2s ease',
            }}
          >
            {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        )}
      </div>
    </div>
  );
}
