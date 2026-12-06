// Base de datos local (IndexedDB). Todo vive en el iPhone; nada sale a internet.
const DB_NAME = 'fcoabskir-habitos';
const DB_VERSION = 1;

export const STORES = {
  settings: { keyPath: 'id' },
  identities: { keyPath: 'id' },
  habits: { keyPath: 'id', indexes: [['area', 'area']] },
  badHabits: { keyPath: 'id' },
  logs: {
    keyPath: 'id',
    indexes: [
      ['date', 'date'],
      ['habitId', 'habitId'],
      ['badHabitId', 'badHabitId'],
      ['habitDate', ['habitId', 'date']],
    ],
  },
  scorecard: { keyPath: 'id' },
  contracts: { keyPath: 'id' },
  journal: { keyPath: 'date' },
  reviews: { keyPath: 'weekStart' },
  milestones: { keyPath: 'key' },
};

export const STORE_NAMES = Object.keys(STORES);

let dbPromise = null;

export function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const [name, def] of Object.entries(STORES)) {
        if (db.objectStoreNames.contains(name)) continue;
        const store = db.createObjectStore(name, { keyPath: def.keyPath });
        for (const [indexName, keyPath] of def.indexes || []) {
          store.createIndex(indexName, keyPath, { unique: false });
        }
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('La base de datos está bloqueada por otra pestaña abierta.'));
  });
  return dbPromise;
}

function requestToPromise(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('Transacción cancelada'));
  });
}

function notifyChange(stores) {
  window.dispatchEvent(new CustomEvent('db-change', { detail: { stores } }));
}

export async function getAll(storeName) {
  const db = await openDB();
  return requestToPromise(db.transaction(storeName, 'readonly').objectStore(storeName).getAll());
}

export async function get(storeName, key) {
  const db = await openDB();
  return requestToPromise(db.transaction(storeName, 'readonly').objectStore(storeName).get(key));
}

export async function put(storeName, value) {
  const db = await openDB();
  const tx = db.transaction(storeName, 'readwrite');
  tx.objectStore(storeName).put(value);
  await txDone(tx);
  notifyChange([storeName]);
  return value;
}

export async function bulkPut(storeName, values) {
  const db = await openDB();
  const tx = db.transaction(storeName, 'readwrite');
  const store = tx.objectStore(storeName);
  for (const v of values) store.put(v);
  await txDone(tx);
  notifyChange([storeName]);
}

export async function remove(storeName, key) {
  const db = await openDB();
  const tx = db.transaction(storeName, 'readwrite');
  tx.objectStore(storeName).delete(key);
  await txDone(tx);
  notifyChange([storeName]);
}

// Reemplaza todo el contenido (usado al importar un respaldo).
export async function replaceAll(data) {
  const db = await openDB();
  const tx = db.transaction(STORE_NAMES, 'readwrite');
  for (const name of STORE_NAMES) {
    const store = tx.objectStore(name);
    store.clear();
    for (const v of data[name] || []) store.put(v);
  }
  await txDone(tx);
  notifyChange(STORE_NAMES);
}

export async function dumpAll() {
  const out = {};
  for (const name of STORE_NAMES) out[name] = await getAll(name);
  return out;
}

export function uid(prefix = '') {
  const id =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  return prefix ? `${prefix}-${id}` : id;
}

// Pide al navegador que no borre los datos por falta de espacio.
export async function requestPersistence() {
  try {
    if (navigator.storage && navigator.storage.persist) {
      const already = await navigator.storage.persisted();
      if (!already) await navigator.storage.persist();
    }
  } catch {
    // Algunos navegadores no lo permiten; el respaldo semanal cubre este caso.
  }
}
