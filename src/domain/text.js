// Frases que la app muestra a partir de los datos de cada hábito.
import { formatMinutes, DAY_ABBR, WEEK_ORDER } from './dates.js';

const lower = (s = '') => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);

export function intentionSentence(habit) {
  const name = habit.name || 'Mi hábito';
  const after = habit.stack && habit.stack.after ? `Después de ${lower(habit.stack.after)}: ` : '';
  const time = habit.intention && habit.intention.time ? ` a las ${habit.intention.time}` : '';
  const place = habit.intention && habit.intention.place ? ` en ${lower(habit.intention.place)}` : '';
  return `${after}${after ? lower(name) : name}${time}${place}.`;
}

export function intentionShort(habit) {
  const parts = [];
  if (habit.stack && habit.stack.after) parts.push(`Después de ${lower(habit.stack.after)}`);
  if (habit.intention && habit.intention.time) parts.push(habit.intention.time);
  if (!parts.length && habit.intention && habit.intention.place) parts.push(habit.intention.place);
  return parts.join(' · ');
}

export function targetText(habit) {
  const t = habit.target || {};
  if (t.type === 'minutes') return `${formatMinutes(t.value)} por semana`;
  return `${t.value} ${t.value === 1 ? 'vez' : 'veces'} por semana`;
}

export function progressText(status) {
  const t = status.target;
  if (t.type === 'minutes') return `${formatMinutes(status.minutes)} de ${formatMinutes(t.value)}`;
  return `${status.count} de ${t.value}`;
}

export function daysText(days = []) {
  if (days.length === 7) return 'Todos los días';
  if (!days.length) return 'Sin días fijos';
  return WEEK_ORDER.filter((d) => days.includes(d))
    .map((d) => DAY_ABBR[d])
    .join(', ');
}
