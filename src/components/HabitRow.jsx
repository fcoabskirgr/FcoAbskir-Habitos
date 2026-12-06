import { IconCheck, IconTwo, IconDash } from './Icons.jsx';
import { intentionShort, progressText } from '../domain/text.js';

export default function HabitRow({ habit, status, onQuick, onOpen, compact = false }) {
  const log = status.todayLog;
  const type = log ? log.type : null;
  const checkClass = [
    'check',
    type === 'done' && 'done',
    type === 'twoMin' && 'two',
    type === 'skipped' && 'skipped',
    !type && status.alert === 'warn' && 'alert-warn',
    !type && status.alert === 'critical' && 'alert-critical',
  ]
    .filter(Boolean)
    .join(' ');
  const label =
    type === 'done'
      ? `${habit.name}: hecho. Abrir opciones`
      : type === 'twoMin'
        ? `${habit.name}: versión de 2 minutos. Abrir opciones`
        : `Marcar ${habit.name} como hecho`;

  return (
    <div className="habit">
      <button className={checkClass} onClick={() => onQuick(habit, status)} aria-label={label}>
        {type === 'done' && <IconCheck />}
        {type === 'twoMin' && <IconTwo />}
        {type === 'skipped' && <IconDash color="var(--text-3)" />}
      </button>
      <button className="habit-body" onClick={() => onOpen(habit)}>
        <div className="row" style={{ gap: 8 }}>
          <div className="habit-name grow ellipsis">{habit.name}</div>
          {status.alert === 'warn' && !type && <span className="badge warn">No falles 2 veces</span>}
          {status.alert === 'critical' && !type && <span className="badge critical">2 fallas seguidas</span>}
        </div>
        {!compact && intentionShort(habit) && <div className="habit-meta ellipsis">{intentionShort(habit)}</div>}
        <div className="habit-foot">
          <div className={`bar${status.pct >= 1 ? ' good' : ''}`} aria-hidden="true">
            <i style={{ width: `${Math.round(status.pct * 100)}%` }} />
          </div>
          <span className="small muted" style={{ whiteSpace: 'nowrap' }}>
            {progressText(status)}
          </span>
        </div>
        <div className="habit-foot" style={{ marginTop: 6 }}>
          <div className="dots" aria-label="Últimos 7 días">
            {status.last7.map((d) => (
              <i key={d.date} className={d.state} />
            ))}
          </div>
          {status.streak > 0 && <span className="badge streak">Racha {status.streak}</span>}
        </div>
      </button>
    </div>
  );
}
