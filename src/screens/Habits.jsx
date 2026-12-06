// Lista de hábitos por área, con su intención y su meta.
import { useState } from 'react';
import HabitEditor from '../components/HabitEditor.jsx';
import { IconPlus, IconChevron } from '../components/Icons.jsx';
import { intentionSentence, targetText, daysText } from '../domain/text.js';
import { newHabit, saveHabit } from '../db/actions.js';
import { useToast } from '../components/ui.jsx';

const AREAS = [
  { id: 'metrics', label: 'Metrics Sphere' },
  { id: 'personal', label: 'Personal y recarga' },
];

export function HabitList({ habits, onEdit }) {
  return AREAS.map((area) => {
    const list = habits.filter((h) => h.area === area.id);
    if (!list.length) return null;
    return (
      <section key={area.id}>
        <h2 className="section-title">{area.label}</h2>
        <div className="list">
          {list.map((h) => (
            <button key={h.id} className="habit" style={{ width: '100%', background: 'none', border: 0, textAlign: 'left' }} onClick={() => onEdit(h)}>
              <div className="grow">
                <div className="habit-name">{h.name}</div>
                <div className="habit-meta">{intentionSentence(h)}</div>
                <div className="habit-meta">
                  {daysText(h.days)} · {targetText(h)}
                </div>
                {h.twoMinute && <div className="habit-meta">2 min: {h.twoMinute}</div>}
              </div>
              <span className="muted" style={{ width: 20, flex: 'none' }}>
                <IconChevron />
              </span>
            </button>
          ))}
        </div>
      </section>
    );
  });
}

export default function Habits({ data }) {
  const { habits, archivedHabits, identities } = data;
  const [editing, setEditing] = useState(null);
  const toast = useToast();

  return (
    <main className="screen">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h1 className="screen-title">Hábitos</h1>
        <button className="btn btn-sm btn-primary" onClick={() => setEditing({ habit: newHabit(habits.length + 1), isNew: true })}>
          <span style={{ width: 18, height: 18, display: 'inline-flex' }}>
            <IconPlus />
          </span>
          Nuevo
        </button>
      </div>
      <p className="screen-sub">Hazlo obvio: cada hábito con su cuándo, dónde y después de qué.</p>

      <HabitList habits={habits} onEdit={(h) => setEditing({ habit: h, isNew: false })} />

      {archivedHabits.length > 0 && (
        <>
          <h2 className="section-title">Archivados</h2>
          <div className="list">
            {archivedHabits.map((h) => (
              <div className="habit" key={h.id}>
                <div className="grow muted">{h.name}</div>
                <button
                  className="btn btn-sm"
                  onClick={async () => {
                    await saveHabit({ ...h, archived: false });
                    toast(`${h.name} volvió a tu lista.`);
                  }}
                >
                  Restaurar
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {editing && (
        <HabitEditor
          habit={editing.habit}
          isNew={editing.isNew}
          identities={identities}
          onClose={() => setEditing(null)}
          onSaved={(h, archived) => toast(archived ? `${h.name} archivado. Sus registros se conservan.` : `${h.name} guardado.`)}
        />
      )}
    </main>
  );
}
