// Carga todos los datos locales y se actualiza sola cuando algo cambia.
import { useCallback, useEffect, useState } from 'react';
import { getAll, get, put, bulkPut } from '../db/database.js';
import { buildSeed } from '../db/seed.js';

const byOrder = (a, b) => (a.order ?? 99) - (b.order ?? 99);

async function ensureSeed() {
  const settings = await get('settings', 'main');
  if (settings) return;
  const seed = buildSeed();
  await bulkPut('identities', seed.identities);
  await bulkPut('habits', seed.habits);
  await bulkPut('badHabits', seed.badHabits);
  await put('settings', seed.settings);
}

async function loadAll() {
  const [settings, identities, habits, badHabits, logs, scorecard, contracts] = await Promise.all([
    get('settings', 'main'),
    getAll('identities'),
    getAll('habits'),
    getAll('badHabits'),
    getAll('logs'),
    getAll('scorecard'),
    getAll('contracts'),
  ]);
  return {
    settings,
    identities: identities.filter((i) => !i.archived),
    habits: habits.filter((h) => !h.archived).sort(byOrder),
    archivedHabits: habits.filter((h) => h.archived).sort(byOrder),
    badHabits: badHabits.filter((b) => !b.archived).sort(byOrder),
    logs,
    scorecard: scorecard.sort((a, b) => (a.time || '').localeCompare(b.time || '')),
    contracts,
  };
}

export function useData() {
  const [state, setState] = useState({ loaded: false, error: null });

  const reload = useCallback(async () => {
    try {
      const data = await loadAll();
      setState({ loaded: true, error: null, ...data });
    } catch (err) {
      setState((s) => ({ ...s, loaded: true, error: err.message || String(err) }));
    }
  }, []);

  useEffect(() => {
    let alive = true;
    const onChange = () => alive && reload();
    (async () => {
      try {
        await ensureSeed();
      } catch (err) {
        if (alive) setState({ loaded: true, error: err.message || String(err) });
        return;
      }
      if (!alive) return;
      // Se escucha hasta que los datos iniciales están completos.
      window.addEventListener('db-change', onChange);
      reload();
    })();
    return () => {
      alive = false;
      window.removeEventListener('db-change', onChange);
    };
  }, [reload]);

  return state;
}

// Fecha de hoy que cambia sola a medianoche o al volver a la app.
import { todayISO } from '../domain/dates.js';
export function useToday() {
  const [today, setToday] = useState(todayISO());
  useEffect(() => {
    const check = () => setToday(todayISO());
    const timer = setInterval(check, 60000);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);
  return today;
}
