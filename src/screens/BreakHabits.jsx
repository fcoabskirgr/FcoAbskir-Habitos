// Malos hábitos con sus 4 leyes invertidas y el contrato de hábitos.
import { useMemo, useState } from 'react';
import BadHabitEditor, { INVERSE_LAWS } from '../components/BadHabitEditor.jsx';
import ContractForm from '../components/ContractForm.jsx';
import { Sheet, useToast } from '../components/ui.jsx';
import { IconPlus } from '../components/Icons.jsx';
import { indexLogs, badHabitWeek } from '../domain/streaks.js';
import { shortDate } from '../domain/dates.js';
import { newBadHabit, newContract } from '../db/actions.js';

export function BadHabitList({ badHabits, onEdit, weekFor }) {
  return (
    <div className="list">
      {badHabits.map((b) => {
        const w = weekFor ? weekFor(b) : null;
        return (
          <div
            key={b.id}
            className="bad"
            role="button"
            tabIndex={0}
            style={{ cursor: 'pointer' }}
            onClick={() => onEdit(b)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onEdit(b)}
          >
            <div className="row">
              <div className="habit-name grow">{b.name}</div>
              {w && (
                <span className="row small" style={{ gap: 6 }}>
                  <span className="badge good">{w.resisted}</span>
                  <span className={`badge ${w.slips ? 'critical' : 'streak'}`}>{w.slips}</span>
                </span>
              )}
            </div>
            {b.cue && <div className="habit-meta">Señal: {b.cue}</div>}
            <ul className="laws">
              {INVERSE_LAWS.filter((l) => b[l.key]).map((l) => (
                <li key={l.key}>
                  <b>{l.label.replace('Hacerlo i', 'I').replace('Hacerlo p', 'P').replace('Hacerlo d', 'D')}</b>
                  <span>{b[l.key]}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export default function BreakHabits({ data, today }) {
  const { badHabits, identities, habits, logs, contracts, settings } = data;
  const [editing, setEditing] = useState(null);
  const [contractOpen, setContractOpen] = useState(null);
  const toast = useToast();
  const { byBad } = useMemo(() => indexLogs(logs), [logs]);
  const contract = [...contracts].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))[0] || null;
  const nameOf = (list, id) => (list.find((x) => x.id === id) || {}).name;

  return (
    <main className="screen">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h1 className="screen-title">Romper</h1>
        <button className="btn btn-sm btn-primary" onClick={() => setEditing({ bad: newBadHabit(badHabits.length + 1), isNew: true })}>
          <span style={{ width: 18, height: 18, display: 'inline-flex' }}>
            <IconPlus />
          </span>
          Nuevo
        </button>
      </div>
      <p className="screen-sub">Invisible, poco atractivo, difícil e insatisfactorio. Verde: evitado; rojo: recaídas esta semana.</p>

      <BadHabitList badHabits={badHabits} weekFor={(b) => badHabitWeek(byBad.get(b.id), today, settings.weekStartsOn ?? 1)} onEdit={(b) => setEditing({ bad: b, isNew: false })} />

      <h2 className="section-title">Contrato de hábitos</h2>
      {contract ? (
        <div className="card">
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
            <span className={`badge ${contract.signedAt ? 'good' : 'warn'}`}>{contract.signedAt ? 'Firmado' : 'Borrador'}</span>
            <span className="small muted">
              {shortDate(contract.startDate)} – {shortDate(contract.endDate)}
            </span>
          </div>
          <p style={{ margin: '6px 0 10px' }}>{contract.commitment}</p>
          <div className="small muted">
            Hábitos: {contract.habitIds.map((id) => nameOf(habits, id)).filter(Boolean).join(', ') || '—'}
          </div>
          <div className="small muted">
            Malos hábitos: {contract.badHabitIds.map((id) => nameOf(badHabits, id)).filter(Boolean).join(', ') || '—'}
          </div>
          <div className="small" style={{ marginTop: 8 }}>
            <b>Consecuencia:</b> {contract.consequence || 'Por definir'}
          </div>
          <div className="small">
            <b>Testigo:</b> {contract.witness || 'Por definir'}
          </div>
          <button className="btn btn-block" style={{ marginTop: 12 }} onClick={() => setContractOpen(contract)}>
            Editar contrato
          </button>
        </div>
      ) : (
        <div className="card">
          <p style={{ marginTop: 0 }}>Un contrato hace visible el costo de fallar. Firma con un testigo y una consecuencia concreta.</p>
          <button className="btn btn-primary btn-block" onClick={() => setContractOpen(newContract())}>
            Crear contrato
          </button>
        </div>
      )}

      {editing && (
        <BadHabitEditor bad={editing.bad} isNew={editing.isNew} identities={identities} habits={habits} onClose={() => setEditing(null)} />
      )}
      {contractOpen && (
        <Sheet title="Contrato de hábitos" onClose={() => setContractOpen(null)} full>
          <ContractForm
            contract={contractOpen}
            habits={habits}
            badHabits={badHabits}
            name={settings.name}
            onSaved={(c) => {
              setContractOpen(null);
              toast(c.signedAt ? 'Contrato guardado.' : 'Borrador guardado.');
            }}
          />
        </Sheet>
      )}
    </main>
  );
}
