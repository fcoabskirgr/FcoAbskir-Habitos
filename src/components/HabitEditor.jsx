// Editor de hábito con las leyes 1 a 3: intención, apilamiento, versión de 2 min y entorno.
import { useState } from 'react';
import { Sheet, Segmented, DayPicker, Field } from './ui.jsx';
import { intentionSentence } from '../domain/text.js';
import { saveHabit } from '../db/actions.js';

export default function HabitEditor({ habit, identities, onClose, onSaved, isNew = false }) {
  const [h, setH] = useState(() => JSON.parse(JSON.stringify(habit)));
  const [aliases, setAliases] = useState((habit.aliases || []).join(', '));
  const set = (patch) => setH((prev) => ({ ...prev, ...patch }));
  const valid = h.name.trim().length > 1 && h.days.length > 0 && Number(h.target.value) > 0;

  const toggleIdentity = (id) =>
    set({ identityIds: h.identityIds.includes(id) ? h.identityIds.filter((x) => x !== id) : [...h.identityIds, id] });

  const save = async (archive = false) => {
    const clean = {
      ...h,
      name: h.name.trim(),
      twoMinute: h.twoMinute.trim(),
      target: { ...h.target, value: Number(h.target.value) },
      defaultMinutes: Number(h.defaultMinutes) || 0,
      aliases: aliases
        .split(',')
        .map((a) => a.trim().toLowerCase())
        .filter(Boolean),
      archived: archive ? true : h.archived,
    };
    await saveHabit(clean);
    onSaved && onSaved(clean, archive);
    onClose();
  };

  return (
    <Sheet
      title={isNew ? 'Nuevo hábito' : 'Editar hábito'}
      onClose={onClose}
      full
      action={
        <button className="btn btn-sm btn-primary" disabled={!valid} onClick={() => save(false)}>
          Guardar
        </button>
      }
    >
      <div className="preview">
        <b>Intención:</b> {intentionSentence(h)}
      </div>

      <Field label="Nombre">
        <input className="input" value={h.name} onChange={(e) => set({ name: e.target.value })} placeholder="Ej. Estudiar Fabric" />
      </Field>

      <Field label="Área">
        <Segmented
          label="Área"
          value={h.area}
          onChange={(v) => set({ area: v })}
          options={[
            { value: 'metrics', label: 'Metrics Sphere' },
            { value: 'personal', label: 'Personal y recarga' },
          ]}
        />
      </Field>

      <div className="field">
        <span>Vota por estas identidades</span>
        <div className="chips">
          {identities.map((i) => (
            <button key={i.id} type="button" className={`chip${h.identityIds.includes(i.id) ? ' on' : ''}`} onClick={() => toggleIdentity(i.id)}>
              {i.statement.replace(/\.$/, '')}
            </button>
          ))}
        </div>
      </div>

      <Field label="Versión de 2 minutos" hint="Regla de los 2 minutos: lo mínimo que cuenta como presentarte.">
        <input className="input" value={h.twoMinute} onChange={(e) => set({ twoMinute: e.target.value })} placeholder="Ej. Abrir el curso" />
      </Field>

      <Field label="Después de… (apilamiento)" hint="Un hábito que ya haces todos los días.">
        <input
          className="input"
          value={h.stack.after}
          onChange={(e) => set({ stack: { ...h.stack, after: e.target.value } })}
          placeholder="Ej. terminar de cenar"
        />
      </Field>

      <div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
        <div style={{ width: 130 }}>
          <Field label="Hora">
            <input
              className="input"
              type="time"
              value={h.intention.time}
              onChange={(e) => set({ intention: { ...h.intention, time: e.target.value } })}
            />
          </Field>
        </div>
        <div className="grow">
          <Field label="Lugar">
            <input
              className="input"
              value={h.intention.place}
              onChange={(e) => set({ intention: { ...h.intention, place: e.target.value } })}
              placeholder="Ej. mi escritorio"
            />
          </Field>
        </div>
      </div>

      <div className="field">
        <span>Días en que toca</span>
        <DayPicker value={h.days} onChange={(days) => set({ days })} />
      </div>

      <div className="field">
        <span>Meta semanal</span>
        <Segmented
          label="Tipo de meta"
          value={h.target.type}
          onChange={(v) => set({ target: { ...h.target, type: v, value: v === 'minutes' ? 120 : 3 } })}
          options={[
            { value: 'count', label: 'Veces' },
            { value: 'minutes', label: 'Minutos' },
          ]}
        />
        <div className="row" style={{ marginTop: 10 }}>
          <input
            className="input"
            type="number"
            inputMode="numeric"
            min="1"
            value={h.target.value}
            onChange={(e) => set({ target: { ...h.target, value: e.target.value } })}
            aria-label="Valor de la meta"
          />
          <span className="muted" style={{ whiteSpace: 'nowrap' }}>
            {h.target.type === 'minutes' ? 'minutos por semana' : 'veces por semana'}
          </span>
        </div>
      </div>

      {h.target.type === 'minutes' && (
        <Field label="Minutos por sesión (registro rápido)">
          <input
            className="input"
            type="number"
            inputMode="numeric"
            min="1"
            value={h.defaultMinutes}
            onChange={(e) => set({ defaultMinutes: e.target.value })}
          />
        </Field>
      )}

      <Field label="Agrupar tentaciones (opcional)" hint="Ley 2: une algo que quieres con algo que necesitas.">
        <input className="input" value={h.bundle} onChange={(e) => set({ bundle: e.target.value })} placeholder="Ej. Solo veo mi serie durante el bloque" />
      </Field>

      <Field label="Diseño del entorno (opcional)" hint="Ley 1: deja la señal a la vista.">
        <textarea className="textarea" value={h.environment} onChange={(e) => set({ environment: e.target.value })} />
      </Field>

      <Field label="Palabras para reconocerlo al escribir" hint="Separadas por comas. Se usarán al registrar con texto o dictado.">
        <input className="input" value={aliases} onChange={(e) => setAliases(e.target.value)} />
      </Field>

      <button className="btn btn-primary btn-block" disabled={!valid} onClick={() => save(false)}>
        Guardar hábito
      </button>
      {!isNew && (
        <button className="btn btn-danger btn-block" style={{ marginTop: 10 }} onClick={() => save(true)}>
          Archivar hábito
        </button>
      )}
    </Sheet>
  );
}
