// Rachas, «nunca fallar dos veces» y progreso semanal de cada hábito.
import { addDays, weekday, weekStart, toISO } from './dates.js';

export const isVote = (log) => !!log && (log.type === 'done' || log.type === 'twoMin');

export function indexLogs(logs) {
  const byHabit = new Map();
  const byBad = new Map();
  for (const l of logs) {
    if (l.habitId) {
      if (!byHabit.has(l.habitId)) byHabit.set(l.habitId, new Map());
      byHabit.get(l.habitId).set(l.date, l);
    } else if (l.badHabitId) {
      if (!byBad.has(l.badHabitId)) byBad.set(l.badHabitId, []);
      byBad.get(l.badHabitId).push(l);
    }
  }
  return { byHabit, byBad };
}

export function habitStart(habit) {
  if (habit.startDate) return habit.startDate;
  if (habit.createdAt) return toISO(new Date(habit.createdAt));
  return '2000-01-01';
}

export function isScheduled(habit, iso) {
  return iso >= habitStart(habit) && (habit.days || []).includes(weekday(iso));
}

export function habitStatus(habit, dayMap = new Map(), today, weekStartsOn = 1) {
  const start = habitStart(habit);
  const todayLog = dayMap.get(today) || null;
  const scheduledToday = isScheduled(habit, today);

  // Racha: días programados seguidos con voto (completo o versión de 2 min).
  // Hoy pendiente no rompe la racha.
  let streak = 0;
  let d = isVote(todayLog) ? today : addDays(today, -1);
  for (let i = 0; i < 1000 && d >= start; i++, d = addDays(d, -1)) {
    if (!isScheduled(habit, d)) continue;
    if (isVote(dayMap.get(d))) streak++;
    else break;
  }

  // Último voto antes de hoy: si recuperaste en un día no programado, no cuenta como falla.
  let lastVote = null;
  d = addDays(today, -1);
  for (let i = 0; i < 120 && d >= start; i++, d = addDays(d, -1)) {
    if (isVote(dayMap.get(d))) {
      lastVote = d;
      break;
    }
  }
  const prev = [];
  d = addDays(today, -1);
  for (let i = 0; i < 120 && d >= start && prev.length < 2; i++, d = addDays(d, -1)) {
    if (isScheduled(habit, d)) prev.push(d);
  }
  const missedDay = (day) => !!day && !isVote(dayMap.get(day)) && !(lastVote && lastVote > day);
  const missed1 = missedDay(prev[0]);
  const missed2 = missed1 && missedDay(prev[1]);
  let alert = 'ok';
  if (!isVote(todayLog)) {
    if (missed2) alert = 'critical';
    else if (missed1) alert = 'warn';
  }

  // Progreso de la semana actual.
  const ws = weekStart(today, weekStartsOn);
  let minutes = 0;
  let count = 0;
  for (let i = 0; i < 7; i++) {
    const di = addDays(ws, i);
    if (di > today) break;
    const l = dayMap.get(di);
    if (isVote(l)) {
      count++;
      minutes += Number(l.minutes) || 0;
    }
  }
  const target = habit.target || { type: 'count', value: (habit.days || []).length, period: 'week' };
  const progressValue = target.type === 'minutes' ? minutes : count;
  const pct = target.value ? Math.min(1, progressValue / target.value) : 0;

  // Últimos 7 días para los puntos de la fila.
  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const di = addDays(today, -i);
    const l = dayMap.get(di);
    const sch = isScheduled(habit, di);
    let state;
    if (l && l.type === 'done') state = 'done';
    else if (l && l.type === 'twoMin') state = 'two';
    else if (di === today) state = sch ? 'pending' : 'off';
    else if (sch) state = 'missed';
    else state = 'off';
    last7.push({ date: di, state, scheduled: sch });
  }

  return {
    todayLog,
    scheduledToday,
    streak,
    alert,
    lastMissed: missed1 ? prev[0] : null,
    minutes,
    count,
    target,
    progressValue,
    pct,
    last7,
  };
}

export function badHabitWeek(badLogs = [], today, weekStartsOn = 1) {
  const ws = weekStart(today, weekStartsOn);
  let resisted = 0;
  let slips = 0;
  let resistedToday = 0;
  let slipsToday = 0;
  for (const l of badLogs) {
    if (l.date < ws || l.date > today) continue;
    if (l.type === 'resisted') resisted++;
    if (l.type === 'slip') slips++;
    if (l.date === today) {
      if (l.type === 'resisted') resistedToday++;
      if (l.type === 'slip') slipsToday++;
    }
  }
  return { resisted, slips, resistedToday, slipsToday };
}
