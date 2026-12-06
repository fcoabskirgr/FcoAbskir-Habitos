// Identidades con sus votos y la Tarjeta de hábitos.
import { useMemo, useState } from 'react';
import Scorecard from '../components/Scorecard.jsx';
import { Sheet, Field, Segmented } from '../components/ui.jsx';
import { IconPlus } from '../components/Icons.jsx';
import { votesByIdentity } from '../domain/votes.js';
import { weekStart } from '../domain/dates.js';
import { newIdentity, saveIdentity } from '../db/actions.js';

export function IdentityEditor({ identity, onClose, isNew }) {
  const [i, setI] = useState({ ...identity });
  const valid = i.statement.trim().length > 8;
  const save = async (archive = false) => {
    await saveIdentity({ ...i, statement: i.statement.trim(), archived: archive ? true : i.archived });
    onClose();
  };
  return (
    <Sheet title={isNew ? 'Nueva identidad' : 'Editar identidad'} onClose={onClose}>
      <Field label="Soy…" hint="Escríbela en presente, como alguien que ya lo es.">
        <textarea className="textarea" value={i.statement} onChange={(e) => setI({ ...i, statement: e.target.value })} />
      </Field>
      <Field label="Área">
        <Segmented
          label="Área"
          value={i.area}
          onChange={(v) => setI({ ...i, area: v })}
          options={[
            { value: 'metrics', label: 'Metrics Sphere' },
            { value: 'personal', label: 'Personal y recarga' },
          ]}
        />
      </Field>
      <button className="btn btn-primary btn-block" disabled={!valid} onClick={() => save(false)}>
        Guardar
      </button>
      {!isNew && (
        <button className="btn btn-danger btn-block" style={{ marginTop: 10 }} onClick={() => save(true)}>
          Archivar
        </button>
      )}
    </Sheet>
  );
}

export function IdentityList({ identities, votesWeek, votesTotal, onEdit }) {
  return (
    <div className="list">
      {identities.map((i) => (
        <button key={i.id} className="vote" style={{ width: '100%', background: 'none', border: 0, textAlign: 'left' }} onClick={() => onEdit(i)}>
          <div className="row">
            <span className="grow">{i.statement}</span>
            {votesWeek && (
              <span style={{ textAlign: 'right' }}>
                <span className="vote-count">{votesWeek.get(i.id) || 0}</span>
                <span className="small muted" style={{ display: 'block' }}>
                  {votesTotal.get(i.id) || 0} en total
                </span>
              </span>
            )}
          </div>
        </button>
      ))}
    </div>
  );
}

export default function Identity({ data, today }) {
  const { identities, habits, badHabits, logs, scorecard, settings } = data;
  const [editing, setEditing] = useState(null);
  const ws = weekStart(today, settings.weekStartsOn ?? 1);
  const votesWeek = useMemo(() => votesByIdentity(logs, habits, badHabits, ws, today), [logs, habits, badHabits, ws, today]);
  const votesTotal = useMemo(() => votesByIdentity(logs, habits, badHabits), [logs, habits, badHabits]);

  return (
    <main className="screen">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h1 className="screen-title">Identidad</h1>
        <button className="btn btn-sm btn-primary" onClick={() => setEditing({ identity: newIdentity(), isNew: true })}>
          <span style={{ width: 18, height: 18, display: 'inline-flex' }}>
            <IconPlus />
          </span>
          Nueva
        </button>
      </div>
      <p className="screen-sub">El objetivo no es hacer un hábito: es convertirte en alguien. Votos de esta semana.</p>

      <IdentityList identities={identities} votesWeek={votesWeek} votesTotal={votesTotal} onEdit={(i) => setEditing({ identity: i, isNew: false })} />

      <h2 className="section-title">Tarjeta de hábitos</h2>
      <p className="small muted" style={{ margin: '-4px 4px 12px' }}>
        Anota lo que haces en un día normal y califícalo. Sin juzgar: solo hacerlo visible.
      </p>
      <Scorecard items={scorecard} />

      {editing && <IdentityEditor identity={editing.identity} isNew={editing.isNew} onClose={() => setEditing(null)} />}
    </main>
  );
}
