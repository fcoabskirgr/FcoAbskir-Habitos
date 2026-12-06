// Cada acción es un voto por la persona que quieres ser.
import { isVote } from './streaks.js';

export function votesByIdentity(logs, habits, badHabits, fromIso, toIso) {
  const habitMap = new Map(habits.map((h) => [h.id, h]));
  const badMap = new Map(badHabits.map((b) => [b.id, b]));
  const votes = new Map();
  const add = (id) => id && votes.set(id, (votes.get(id) || 0) + 1);
  for (const l of logs) {
    if (fromIso && l.date < fromIso) continue;
    if (toIso && l.date > toIso) continue;
    if (l.habitId && isVote(l)) {
      const h = habitMap.get(l.habitId);
      if (h) (h.identityIds || []).forEach(add);
    } else if (l.badHabitId && l.type === 'resisted') {
      const b = badMap.get(l.badHabitId);
      if (b) add(b.identityId);
    }
  }
  return votes;
}

export function votesForLog(log, habits, badHabits, identities) {
  const ids = [];
  if (log.habitId && isVote(log)) {
    const h = habits.find((x) => x.id === log.habitId);
    if (h) ids.push(...(h.identityIds || []));
  } else if (log.badHabitId && log.type === 'resisted') {
    const b = badHabits.find((x) => x.id === log.badHabitId);
    if (b && b.identityId) ids.push(b.identityId);
  }
  return ids.map((id) => identities.find((i) => i.id === id)).filter(Boolean);
}

// Convierte «Soy un artista que crea.» en «artista que crea».
export function identityShort(statement = '') {
  return statement
    .replace(/^soy\s+(un|una|alguien)?\s*/i, (m, art) => (art && art.toLowerCase() === 'alguien' ? 'alguien ' : ''))
    .replace(/\.$/, '')
    .trim();
}
