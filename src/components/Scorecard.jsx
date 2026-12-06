// Tarjeta de hábitos: lista tus conductas del día y califícalas (+ ayuda, – estorba, = neutral).
import { useState } from 'react';
import { Segmented } from './ui.jsx';
import { IconTrash } from './Icons.jsx';
import { saveScorecardItem, deleteScorecardItem } from '../db/actions.js';

const RATE = {
  '+': { cls: 'plus', label: 'Me ayuda' },
  '-': { cls: 'minus', label: 'Me estorba' },
  '=': { cls: 'neutral', label: 'Neutral' },
};

export default function Scorecard({ items }) {
  const [time, setTime] = useState('');
  const [behavior, setBehavior] = useState('');
  const [rating, setRating] = useState('=');

  const add = async () => {
    if (!behavior.trim()) return;
    await saveScorecardItem({ time, behavior: behavior.trim(), rating });
    setBehavior('');
    setTime('');
    setRating('=');
  };

  const counts = items.reduce((acc, i) => ({ ...acc, [i.rating]: (acc[i.rating] || 0) + 1 }), {});

  return (
    <div>
      {items.length > 0 && (
        <p className="small muted" style={{ margin: '0 4px 10px' }}>
          {counts['+'] || 0} te ayudan · {counts['-'] || 0} te estorban · {counts['='] || 0} neutrales
        </p>
      )}
      <div className="list">
        {items.length === 0 && <div className="empty small">Aún no hay conductas. Empieza por tu rutina de la noche.</div>}
        {items.map((i) => (
          <div className="score-item" key={i.id}>
            <span className={`score-rate ${RATE[i.rating].cls}`} aria-label={RATE[i.rating].label}>
              {i.rating === '-' ? '–' : i.rating}
            </span>
            <div className="grow">
              <div>{i.behavior}</div>
              {i.time && <div className="small muted">{i.time}</div>}
            </div>
            <button className="icon-btn" aria-label={`Borrar ${i.behavior}`} onClick={() => deleteScorecardItem(i.id)}>
              <IconTrash />
            </button>
          </div>
        ))}
      </div>
      <div className="card" style={{ marginTop: 10 }}>
        <div className="row" style={{ gap: 8 }}>
          <input className="input" type="time" style={{ width: 112, flex: 'none' }} value={time} onChange={(e) => setTime(e.target.value)} aria-label="Hora" />
          <input
            className="input grow"
            value={behavior}
            onChange={(e) => setBehavior(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && add()}
            placeholder="Ej. Pongo otro capítulo"
            aria-label="Conducta"
          />
        </div>
        <div style={{ marginTop: 10 }}>
          <Segmented
            label="Calificación"
            value={rating}
            onChange={setRating}
            options={[
              { value: '+', label: '+ Ayuda' },
              { value: '=', label: '= Neutral' },
              { value: '-', label: '– Estorba' },
            ]}
          />
        </div>
        <button className="btn btn-primary btn-block" style={{ marginTop: 10 }} disabled={!behavior.trim()} onClick={add}>
          Agregar conducta
        </button>
      </div>
    </div>
  );
}
