// Editor de mal hábito: las 4 leyes invertidas.
import { useState } from 'react';
import { Sheet, Field } from './ui.jsx';
import { saveBadHabit } from '../db/actions.js';

export const INVERSE_LAWS = [
  { key: 'invisible', label: 'Hacerlo invisible', hint: 'Quita la señal de tu entorno.' },
  { key: 'unattractive', label: 'Hacerlo poco atractivo', hint: 'Recuerda lo que te cuesta.' },
  { key: 'difficult', label: 'Hacerlo difícil', hint: 'Agrega fricción o un compromiso previo.' },
  { key: 'unsatisfying', label: 'Hacerlo insatisfactorio', hint: 'Que tenga una consecuencia visible.' },
];

export default function BadHabitEditor({ bad, identities, habits, onClose, isNew = false }) {
  const [b, setB] = useState(() => ({ ...bad }));
  const [aliases, setAliases] = useState((bad.aliases || []).join(', '));
  const set = (patch) => setB((prev) => ({ ...prev, ...patch }));
  const valid = b.name.trim().length > 1;

  const save = async (archive = false) => {
    await saveBadHabit({
      ...b,
      name: b.name.trim(),
      aliases: aliases
        .split(',')
        .map((a) => a.trim().toLowerCase())
        .filter(Boolean),
      archived: archive ? true : b.archived,
    });
    onClose();
  };

  return (
    <Sheet
      title={isNew ? 'Nuevo mal hábito' : 'Editar mal hábito'}
      onClose={onClose}
      full
      action={
        <button className="btn btn-sm btn-primary" disabled={!valid} onClick={() => save(false)}>
          Guardar
        </button>
      }
    >
      <Field label="Mal hábito">
        <input className="input" value={b.name} onChange={(e) => set({ name: e.target.value })} placeholder="Ej. Series sin límite" />
      </Field>
      <Field label="Señal que lo dispara">
        <input className="input" value={b.cue} onChange={(e) => set({ cue: e.target.value })} placeholder="Ej. Termina un capítulo tarde" />
      </Field>
      {INVERSE_LAWS.map((law) => (
        <Field key={law.key} label={law.label} hint={law.hint}>
          <textarea className="textarea" value={b[law.key]} onChange={(e) => set({ [law.key]: e.target.value })} />
        </Field>
      ))}
      <Field label="Evitarlo vota por">
        <select className="select" value={b.identityId} onChange={(e) => set({ identityId: e.target.value })}>
          <option value="">Ninguna identidad</option>
          {identities.map((i) => (
            <option key={i.id} value={i.id}>
              {i.statement}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Hábito de reemplazo (opcional)">
        <select className="select" value={b.replacementHabitId} onChange={(e) => set({ replacementHabitId: e.target.value })}>
          <option value="">Ninguno</option>
          {habits.map((h) => (
            <option key={h.id} value={h.id}>
              {h.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Palabras para reconocerlo al escribir" hint="Separadas por comas.">
        <input className="input" value={aliases} onChange={(e) => setAliases(e.target.value)} />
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
