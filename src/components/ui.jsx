// Componentes básicos reutilizables.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { DAY_SHORT, WEEK_ORDER } from '../domain/dates.js';

export function Sheet({ title, onClose, children, full = false, action = null }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);
  return (
    <div className="overlay" onClick={onClose} role="presentation">
      <div className={`sheet${full ? ' full' : ''}`} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={title}>
        <div className="grabber" />
        <div className="sheet-head">
          <button className="btn btn-ghost btn-sm" onClick={onClose}>
            Cerrar
          </button>
          <h2 className="ellipsis">{title}</h2>
          <div style={{ minWidth: 64, display: 'flex', justifyContent: 'flex-end' }}>{action}</div>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Segmented({ options, value, onChange, label }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className={value === o.value ? 'on' : ''}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function DayPicker({ value = [], onChange }) {
  const toggle = (d) => onChange(value.includes(d) ? value.filter((x) => x !== d) : [...value, d].sort());
  return (
    <div className="daypick" role="group" aria-label="Días de la semana">
      {WEEK_ORDER.map((d) => (
        <button key={d} type="button" className={value.includes(d) ? 'on' : ''} aria-pressed={value.includes(d)} onClick={() => toggle(d)}>
          {DAY_SHORT[d]}
        </button>
      ))}
    </div>
  );
}

export function Field({ label, hint, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <p className="hint">{hint}</p>}
    </label>
  );
}

export function Ring({ value, size = 76, stroke = 8, label, color = 'var(--green)', track = 'rgba(255,255,255,0.14)' }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value || 0));
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${c * pct} ${c}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: 'stroke-dasharray 0.4s ease' }}
      />
      <text x="50%" y="50%" dy="0.35em" textAnchor="middle" className="ring-label">
        {label}
      </text>
    </svg>
  );
}

export function Disclaimer() {
  return (
    <p className="disclaimer">
      App de seguimiento personal. Tus datos se guardan solo en este iPhone y no se envían a ningún servidor.
      No sustituye orientación médica ni profesional.
    </p>
  );
}

// Avisos breves con opción de deshacer.
const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const show = useCallback((message, opts = {}) => {
    clearTimeout(timer.current);
    setToast({ message, ...opts, key: Date.now() });
    timer.current = setTimeout(() => setToast(null), opts.duration || 4200);
  }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && (
        <div className="toast" role="status" aria-live="polite" key={toast.key}>
          <div className="grow">{toast.message}</div>
          {toast.actionLabel && (
            <button
              onClick={() => {
                clearTimeout(timer.current);
                setToast(null);
                toast.onAction && toast.onAction();
              }}
            >
              {toast.actionLabel}
            </button>
          )}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
