// Respaldo: exportar a JSON (completo) o CSV (registros) e importar un JSON.
import { dumpAll, replaceAll, STORE_NAMES } from './database.js';
import { updateSettings } from './actions.js';
import { todayISO } from '../domain/dates.js';

const BACKUP_FORMAT = 'fcoabskir-habitos';
const BACKUP_VERSION = 1;

async function deliverFile(blob, filename, title) {
  const file = new File([blob], filename, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return 'shared';
    } catch (err) {
      if (err && err.name === 'AbortError') return 'cancelled';
      // Si compartir falla, se descarga.
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}

export async function exportJSON() {
  const data = await dumpAll();
  const payload = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    ...data,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const result = await deliverFile(blob, `fcoabskir-habitos-respaldo-${todayISO()}.json`, 'Respaldo fcoabskir - Hábitos');
  if (result !== 'cancelled') await updateSettings({ lastBackupAt: new Date().toISOString() });
  return result;
}

const TYPE_LABELS = {
  done: 'Completo',
  twoMin: 'Versión 2 min',
  skipped: 'Omitido',
  slip: 'Recaída',
  resisted: 'Resistido',
};

function csvCell(value) {
  const s = value === null || value === undefined ? '' : String(value);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function exportCSV() {
  const data = await dumpAll();
  const habits = new Map(data.habits.map((h) => [h.id, h.name]));
  const bads = new Map(data.badHabits.map((b) => [b.id, b.name]));
  const rows = [['fecha', 'tipo', 'nombre', 'registro', 'minutos', 'nota', 'origen']];
  const logs = [...data.logs].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  for (const l of logs) {
    rows.push([
      l.date,
      l.habitId ? 'Hábito' : 'Mal hábito',
      l.habitId ? habits.get(l.habitId) || l.habitId : bads.get(l.badHabitId) || l.badHabitId,
      TYPE_LABELS[l.type] || l.type,
      l.minutes || '',
      l.note || '',
      l.source === 'text' ? 'Texto' : 'Toque',
    ]);
  }
  const csv = '﻿' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  return deliverFile(blob, `fcoabskir-habitos-registros-${todayISO()}.csv`, 'Registros fcoabskir - Hábitos');
}

export async function readBackupFile(file) {
  const text = await file.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('El archivo no es un JSON válido.');
  }
  if (data.format !== BACKUP_FORMAT) throw new Error('Este archivo no es un respaldo de fcoabskir - Hábitos.');
  if (data.version > BACKUP_VERSION) throw new Error('El respaldo viene de una versión más nueva de la app.');
  for (const name of STORE_NAMES) {
    if (data[name] !== undefined && !Array.isArray(data[name])) {
      throw new Error(`El respaldo está dañado (sección «${name}»).`);
    }
  }
  return {
    data,
    summary: {
      exportedAt: data.exportedAt,
      habits: (data.habits || []).length,
      logs: (data.logs || []).length,
    },
  };
}

export async function importBackup(data) {
  const clean = {};
  for (const name of STORE_NAMES) clean[name] = data[name] || [];
  await replaceAll(clean);
}
