// Operaciones de escritura que usan las pantallas.
import { put, remove, uid, get } from './database.js';
import { todayISO } from '../domain/dates.js';

export async function updateSettings(patch) {
  const current = (await get('settings', 'main')) || { id: 'main' };
  return put('settings', { ...current, ...patch });
}

// Un registro por hábito y por día: si ya existe, se actualiza.
export async function logHabit({ habit, date, type, minutes = 0, note = '', source = 'tap', rawText = '' }, existing) {
  const log = {
    id: existing ? existing.id : uid('l'),
    date,
    habitId: habit.id,
    badHabitId: null,
    type,
    minutes: Number(minutes) || 0,
    note,
    source,
    rawText,
    createdAt: existing ? existing.createdAt : new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  return put('logs', log);
}

// Los malos hábitos admiten varios registros por día.
export async function logBadHabit({ badHabit, date, type, note = '', source = 'tap', rawText = '' }) {
  return put('logs', {
    id: uid('l'),
    date,
    habitId: null,
    badHabitId: badHabit.id,
    type,
    minutes: 0,
    note,
    source,
    rawText,
    createdAt: new Date().toISOString(),
  });
}

export function removeLog(id) {
  return remove('logs', id);
}

export function restoreLog(log) {
  return put('logs', log);
}

export function newHabit(order = 99) {
  return {
    id: uid('h'),
    name: '',
    area: 'personal',
    identityIds: [],
    twoMinute: '',
    target: { type: 'count', value: 3, period: 'week' },
    defaultMinutes: 30,
    days: [1, 3, 5],
    intention: { time: '', place: '' },
    stack: { after: '' },
    bundle: '',
    environment: '',
    aliases: [],
    order,
    startDate: todayISO(),
    createdAt: new Date().toISOString(),
    archived: false,
  };
}

export function saveHabit(habit) {
  return put('habits', habit);
}

export function newBadHabit(order = 99) {
  return {
    id: uid('b'),
    name: '',
    identityId: '',
    cue: '',
    invisible: '',
    unattractive: '',
    difficult: '',
    unsatisfying: '',
    replacementHabitId: '',
    aliases: [],
    order,
    createdAt: new Date().toISOString(),
    archived: false,
  };
}

export function saveBadHabit(bad) {
  return put('badHabits', bad);
}

export function newIdentity() {
  return { id: uid('id'), statement: 'Soy alguien que ', area: 'personal', createdAt: new Date().toISOString(), archived: false };
}

export function saveIdentity(identity) {
  return put('identities', identity);
}

export function saveScorecardItem(item) {
  return put('scorecard', { createdAt: new Date().toISOString(), ...item, id: item.id || uid('s') });
}

export function deleteScorecardItem(id) {
  return remove('scorecard', id);
}

export function newContract() {
  const start = todayISO();
  const end = new Date();
  end.setMonth(end.getMonth() + 3);
  return {
    id: uid('c'),
    commitment: 'Cumplir mis 8 horas semanales de Metrics Sphere y no fallar dos veces seguidas ningún hábito.',
    habitIds: ['h-ms'],
    badHabitIds: ['b-series'],
    consequence: 'Por definir',
    witness: 'Por definir',
    startDate: start,
    endDate: `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, '0')}-${String(end.getDate()).padStart(2, '0')}`,
    status: 'draft',
    signedAt: null,
    breaches: [],
    createdAt: new Date().toISOString(),
  };
}

export function saveContract(contract) {
  return put('contracts', contract);
}
