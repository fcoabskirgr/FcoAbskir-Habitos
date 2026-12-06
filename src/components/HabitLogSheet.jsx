// Hoja para registrar un hábito: completo, versión de 2 min, omitido; hoy o ayer.
import { useState } from 'react';
import { Sheet, Segmented } from './ui.jsx';
import { addDays, formatMinutes } from '../domain/dates.js';
import { intentionSentence } from '../domain/text.js';

const MINUTE_CHOICES = [15, 30, 45, 60, 90, 120];

export default function HabitLogSheet({ habit, dayMap, today, onClose, onLog, onDelete }) {
  const [day, setDay] = useState('today');
  const date = day === 'today' ? today : addDays(today, -1);
  const existing = dayMap.get(date) || null;
  const isMinutes = habit.target && habit.target.type === 'minutes';
  const [minutes, setMinutes] = useState(
    existing && existing.type === 'done' && existing.minutes ? existing.minutes : habit.defaultMinutes || 30
  );
  const [note, setNote] = useState(existing ? existing.note || '' : '');

  const statusText = existing
    ? existing.type === 'done'
      ? `Registrado como completo${existing.minutes ? ` (${formatMinutes(existing.minutes)})` : ''}.`
      : existing.type === 'twoMin'
        ? 'Registrado con la versión de 2 minutos.'
        : 'Registrado como «no se pudo».'
    : 'Sin registro.';

  return (
    <Sheet title={habit.name} onClose={onClose}>
      <div className="preview">{intentionSentence(habit)}</div>

      <Segmented
        label="Día del registro"
        value={day}
        onChange={(v) => {
          setDay(v);
          const d = v === 'today' ? today : addDays(today, -1);
          const ex = dayMap.get(d);
          setNote(ex ? ex.note || '' : '');
          if (ex && ex.type === 'done' && ex.minutes) setMinutes(ex.minutes);
        }}
        options={[
          { value: 'today', label: 'Hoy' },
          { value: 'yesterday', label: 'Ayer' },
        ]}
      />
      <p className="small muted" style={{ margin: '10px 4px 16px' }}>
        {statusText}
      </p>

      {isMinutes && (
        <div className="field">
          <span>Tiempo dedicado</span>
          <div className="chips">
            {MINUTE_CHOICES.map((m) => (
              <button key={m} type="button" className={`chip${minutes === m ? ' on' : ''}`} onClick={() => setMinutes(m)}>
                {formatMinutes(m)}
              </button>
            ))}
          </div>
          <div className="row" style={{ marginTop: 10 }}>
            <input
              className="input"
              type="number"
              inputMode="numeric"
              min="1"
              max="600"
              value={minutes}
              onChange={(e) => setMinutes(Math.max(0, Number(e.target.value)))}
              aria-label="Minutos"
            />
            <span className="muted">minutos</span>
          </div>
        </div>
      )}

      <div className="stack">
        <button
          className="btn btn-primary btn-block"
          onClick={() => onLog({ habit, date, type: 'done', minutes: isMinutes ? minutes : habit.defaultMinutes || 0, note }, existing)}
        >
          Completo{isMinutes ? ` · ${formatMinutes(minutes)}` : ''}
        </button>
        <button className="btn btn-block" onClick={() => onLog({ habit, date, type: 'twoMin', minutes: 2, note }, existing)}>
          Solo la versión de 2 min
        </button>
        {habit.twoMinute && (
          <p className="hint" style={{ textAlign: 'center', marginTop: 4 }}>
            «{habit.twoMinute}». También cuenta como voto.
          </p>
        )}
        <button className="btn btn-block btn-ghost" onClick={() => onLog({ habit, date, type: 'skipped', minutes: 0, note }, existing)}>
          No se pudo
        </button>
      </div>

      <label className="field" style={{ marginTop: 16 }}>
        <span>Nota (opcional)</span>
        <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Qué funcionó o qué ajustar" />
      </label>

      {existing && (
        <button className="btn btn-danger btn-block" onClick={() => onDelete(existing)}>
          Borrar registro de {day === 'today' ? 'hoy' : 'ayer'}
        </button>
      )}
    </Sheet>
  );
}
