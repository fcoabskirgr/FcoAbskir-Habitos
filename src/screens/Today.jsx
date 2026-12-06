// Pantalla principal: lo que toca hoy, alertas, malos hábitos y votos de la semana.
import { useMemo, useState } from 'react';
import HabitRow from '../components/HabitRow.jsx';
import HabitLogSheet from '../components/HabitLogSheet.jsx';
import { Ring, Disclaimer, useToast } from '../components/ui.jsx';
import { indexLogs, habitStatus, badHabitWeek } from '../domain/streaks.js';
import { votesByIdentity, votesForLog, identityShort } from '../domain/votes.js';
import { greeting, longDate, weekStart, formatMinutes, relativeDay, daysBetween, todayISO } from '../domain/dates.js';
import { logHabit, logBadHabit, removeLog, restoreLog } from '../db/actions.js';

export default function Today({ data, today, goTo }) {
  const { settings, habits, badHabits, identities, logs } = data;
  const toast = useToast();
  const [openHabit, setOpenHabit] = useState(null);
  const weekStartsOn = settings.weekStartsOn ?? 1;

  const { byHabit, byBad } = useMemo(() => indexLogs(logs), [logs]);
  const statuses = useMemo(() => {
    const m = new Map();
    for (const h of habits) m.set(h.id, habitStatus(h, byHabit.get(h.id), today, weekStartsOn));
    return m;
  }, [habits, byHabit, today, weekStartsOn]);

  const scheduled = habits.filter((h) => statuses.get(h.id).scheduledToday);
  const others = habits.filter((h) => !statuses.get(h.id).scheduledToday);
  const doneToday = scheduled.filter((h) => {
    const l = statuses.get(h.id).todayLog;
    return l && (l.type === 'done' || l.type === 'twoMin');
  }).length;
  const alerts = habits
    .map((h) => ({ habit: h, status: statuses.get(h.id) }))
    .filter((x) => x.status.alert !== 'ok');

  const ws = weekStart(today, weekStartsOn);
  const weekVotes = useMemo(() => votesByIdentity(logs, habits, badHabits, ws, today), [logs, habits, badHabits, ws, today]);
  const todayVotes = useMemo(() => {
    let n = 0;
    for (const v of votesByIdentity(logs, habits, badHabits, today, today).values()) n += v;
    return n;
  }, [logs, habits, badHabits, today]);
  const weekMinutes = habits
    .filter((h) => h.area === 'metrics' && h.target && h.target.type === 'minutes')
    .reduce((sum, h) => sum + statuses.get(h.id).minutes, 0);

  const voteMessage = (log) => {
    const ids = votesForLog(log, habits, badHabits, identities);
    if (!ids.length) return '';
    return ` +1 voto: ${ids.map((i) => identityShort(i.statement)).join(' · ')}.`;
  };

  const doLog = async (payload, existing) => {
    const previous = existing ? { ...existing } : null;
    const saved = await logHabit(payload, existing);
    setOpenHabit(null);
    const st = habitStatus(payload.habit, new Map([...(byHabit.get(payload.habit.id) || new Map()), [saved.date, saved]]), today, weekStartsOn);
    const when = payload.date === today ? '' : ` (${relativeDay(payload.date, today)})`;
    let msg;
    if (saved.type === 'done') {
      msg = `${payload.habit.name}${when}: hecho${saved.minutes && payload.habit.target.type === 'minutes' ? `, ${formatMinutes(saved.minutes)}` : ''}.${voteMessage(saved)}`;
      if (payload.habit.target.type === 'minutes') msg += ` Semana: ${formatMinutes(st.minutes)} de ${formatMinutes(payload.habit.target.value)}.`;
    } else if (saved.type === 'twoMin') {
      msg = `Versión de 2 min registrada${when}. Lo importante es presentarte.${voteMessage(saved)}`;
    } else {
      msg = `Anotado${when}. Mañana no falles dos veces: basta con la versión de 2 min.`;
    }
    toast(msg, {
      actionLabel: 'Deshacer',
      onAction: () => (previous ? restoreLog(previous) : removeLog(saved.id)),
    });
  };

  const onQuick = (habit, status) => {
    const l = status.todayLog;
    if (l && (l.type === 'done' || l.type === 'twoMin')) {
      setOpenHabit(habit);
      return;
    }
    doLog({ habit, date: today, type: 'done', minutes: habit.defaultMinutes || 0 }, l);
  };

  const onDelete = async (log) => {
    await removeLog(log.id);
    setOpenHabit(null);
    toast('Registro borrado.', { actionLabel: 'Deshacer', onAction: () => restoreLog(log) });
  };

  const onBad = async (bad, type) => {
    const saved = await logBadHabit({ badHabit: bad, date: today, type });
    if (type === 'resisted') {
      toast(`Lo evitaste: ${bad.name.toLowerCase()}.${voteMessage(saved)}`, { actionLabel: 'Deshacer', onAction: () => removeLog(saved.id) });
    } else {
      toast(`Registrado sin culpa. Para la próxima: ${bad.difficult || 'hazlo más difícil'}.`, {
        actionLabel: 'Deshacer',
        onAction: () => removeLog(saved.id),
        duration: 6000,
      });
    }
  };

  const createdDay = settings.createdAt ? todayISO(new Date(settings.createdAt)) : today;
  const backupDue = settings.lastBackupAt
    ? daysBetween(todayISO(new Date(settings.lastBackupAt)), today) >= 7
    : daysBetween(createdDay, today) >= 7;

  const pctToday = scheduled.length ? doneToday / scheduled.length : 0;

  return (
    <main className="screen">
      <div className="hello">
        {greeting()}, {settings.name || 'Francisco'}
      </div>
      <div className="date-line">{longDate(today, true)}</div>

      <section className="summary" aria-label="Resumen de hoy">
        <Ring value={pctToday} label={scheduled.length ? `${doneToday}/${scheduled.length}` : '—'} />
        <div className="grow">
          <div className="big">
            {scheduled.length === 0
              ? 'Hoy no tienes hábitos fijos'
              : doneToday === scheduled.length
                ? 'Día completo'
                : `${scheduled.length - doneToday} por hacer hoy`}
          </div>
          <div className="sub">Cada acción es un voto por quien quieres ser.</div>
          <div className="kpis">
            <div className="kpi">
              <b>{todayVotes}</b>
              <span>votos hoy</span>
            </div>
            <div className="kpi">
              <b>{formatMinutes(weekMinutes)}</b>
              <span>Metrics Sphere semana</span>
            </div>
          </div>
        </div>
      </section>

      {alerts.map(({ habit, status }) => (
        <div key={habit.id} className={`alert ${status.alert}`} role="alert">
          <span className="dot" />
          <div>
            <b>
              {status.alert === 'critical'
                ? `${habit.name}: van dos fallas seguidas`
                : `${habit.name}: el ${relativeDay(status.lastMissed, today)} no se hizo`}
            </b>
            <span className="small">
              {status.scheduledToday ? 'Hoy toca: ' : 'Recupera hoy aunque no toque: '}
              basta con la versión de 2 min, «{habit.twoMinute || 'empezar'}».
            </span>
          </div>
        </div>
      ))}

      <h2 className="section-title">
        Hoy toca <small>{scheduled.length ? `${doneToday} de ${scheduled.length}` : ''}</small>
      </h2>
      {scheduled.length ? (
        <div className="list">
          {scheduled.map((h) => (
            <HabitRow key={h.id} habit={h} status={statuses.get(h.id)} onQuick={onQuick} onOpen={setOpenHabit} />
          ))}
        </div>
      ) : (
        <div className="card empty">Día libre de hábitos fijos. Si te da tiempo, adelanta alguno de abajo.</div>
      )}

      {others.length > 0 && (
        <>
          <h2 className="section-title">Si te da tiempo</h2>
          <div className="list">
            {others.map((h) => (
              <HabitRow key={h.id} habit={h} status={statuses.get(h.id)} onQuick={onQuick} onOpen={setOpenHabit} compact />
            ))}
          </div>
        </>
      )}

      {badHabits.length > 0 && (
        <>
          <h2 className="section-title">
            Malos hábitos <small>esta semana</small>
          </h2>
          <div className="list">
            {badHabits.map((b) => {
              const w = badHabitWeek(byBad.get(b.id), today, weekStartsOn);
              return (
                <div className="bad" key={b.id}>
                  <div className="row">
                    <div className="grow">
                      <div className="habit-name">{b.name}</div>
                      <div className="habit-meta">{b.difficult}</div>
                    </div>
                  </div>
                  <div className="row small" style={{ marginTop: 6, gap: 8 }}>
                    <span className="badge good">Evitado {w.resisted}</span>
                    <span className={`badge ${w.slips ? 'critical' : 'streak'}`}>Recaídas {w.slips}</span>
                  </div>
                  <div className="bad-actions">
                    <button className="btn btn-good btn-sm" onClick={() => onBad(b, 'resisted')}>
                      Lo evité{w.resistedToday ? ` · ${w.resistedToday}` : ''}
                    </button>
                    <button className="btn btn-bad btn-sm" onClick={() => onBad(b, 'slip')}>
                      Recaí{w.slipsToday ? ` · ${w.slipsToday}` : ''}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <h2 className="section-title">
        Votos de la semana <small>desde el {longDate(ws).split(' ').slice(1).join(' ')}</small>
      </h2>
      <div className="list">
        {identities.map((i) => (
          <div className="vote" key={i.id}>
            <div className="row">
              <span className="grow">{i.statement}</span>
              <span className="vote-count">{weekVotes.get(i.id) || 0}</span>
            </div>
          </div>
        ))}
      </div>

      {backupDue && (
        <div className="alert info" style={{ marginTop: 18 }}>
          <span className="dot" />
          <div className="grow">
            <b>Haz tu respaldo semanal</b>
            <span className="small">Tus datos solo viven en este iPhone. Guarda una copia en Archivos o iCloud Drive.</span>
            <div style={{ marginTop: 8 }}>
              <button className="btn btn-sm btn-primary" onClick={() => goTo('ajustes')}>
                Ir a respaldo
              </button>
            </div>
          </div>
        </div>
      )}

      <Disclaimer />

      {openHabit && (
        <HabitLogSheet
          habit={openHabit}
          dayMap={byHabit.get(openHabit.id) || new Map()}
          today={today}
          onClose={() => setOpenHabit(null)}
          onLog={doLog}
          onDelete={onDelete}
        />
      )}
    </main>
  );
}
