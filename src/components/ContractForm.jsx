// Contrato de hábitos (Ley 4 invertida): compromiso, testigo y consecuencia.
import { useState } from 'react';
import { Field } from './ui.jsx';
import { saveContract } from '../db/actions.js';
import { shortDate } from '../domain/dates.js';

export default function ContractForm({ contract, habits, badHabits, name, onSaved }) {
  const [c, setC] = useState(() => ({ ...contract }));
  const set = (patch) => setC((prev) => ({ ...prev, ...patch }));
  const toggle = (key, id) => set({ [key]: c[key].includes(id) ? c[key].filter((x) => x !== id) : [...c[key], id] });

  const save = async (sign) => {
    const saved = {
      ...c,
      status: sign ? 'active' : c.status,
      signedAt: sign ? new Date().toISOString() : c.signedAt,
    };
    await saveContract(saved);
    onSaved && onSaved(saved);
  };

  return (
    <div>
      <Field label="Me comprometo a">
        <textarea className="textarea" value={c.commitment} onChange={(e) => set({ commitment: e.target.value })} />
      </Field>
      <div className="field">
        <span>Hábitos del contrato</span>
        <div className="chips">
          {habits.map((h) => (
            <button key={h.id} type="button" className={`chip${c.habitIds.includes(h.id) ? ' on' : ''}`} onClick={() => toggle('habitIds', h.id)}>
              {h.name}
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <span>Malos hábitos del contrato</span>
        <div className="chips">
          {badHabits.map((b) => (
            <button key={b.id} type="button" className={`chip${c.badHabitIds.includes(b.id) ? ' on' : ''}`} onClick={() => toggle('badHabitIds', b.id)}>
              {b.name}
            </button>
          ))}
        </div>
      </div>
      <Field label="Si fallo dos veces seguidas, la consecuencia es" hint="Algo concreto que te cueste un poco. Puedes dejarlo por definir.">
        <input className="input" value={c.consequence} onChange={(e) => set({ consequence: e.target.value })} />
      </Field>
      <Field label="Testigo" hint="Quien firma contigo y te pide cuentas.">
        <input className="input" value={c.witness} onChange={(e) => set({ witness: e.target.value })} />
      </Field>
      <div className="row" style={{ gap: 10 }}>
        <div className="grow">
          <Field label="Desde">
            <input className="input" type="date" value={c.startDate} onChange={(e) => set({ startDate: e.target.value })} />
          </Field>
        </div>
        <div className="grow">
          <Field label="Hasta">
            <input className="input" type="date" value={c.endDate} onChange={(e) => set({ endDate: e.target.value })} />
          </Field>
        </div>
      </div>
      {c.signedAt ? (
        <p className="small muted" style={{ margin: '0 4px 12px' }}>
          Firmado por {name} el {shortDate(c.signedAt.slice(0, 10))}.
        </p>
      ) : null}
      <div className="stack">
        {!c.signedAt && (
          <button className="btn btn-primary btn-block" onClick={() => save(true)}>
            Firmar contrato
          </button>
        )}
        <button className={`btn btn-block${c.signedAt ? ' btn-primary' : ''}`} onClick={() => save(false)}>
          {c.signedAt ? 'Guardar cambios' : 'Guardar como borrador'}
        </button>
      </div>
    </div>
  );
}
