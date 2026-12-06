// Ajustes: nombre, apariencia, respaldo e instalación.
import { useRef, useState } from 'react';
import { Field, Segmented, Sheet, Disclaimer, useToast } from '../components/ui.jsx';
import { updateSettings } from '../db/actions.js';
import { exportJSON, exportCSV, readBackupFile, importBackup } from '../db/backup.js';
import { shortDate, todayISO } from '../domain/dates.js';

const isStandalone = () =>
  (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;

export default function Settings({ data }) {
  const { settings, logs } = data;
  const toast = useToast();
  const [name, setName] = useState(settings.name || '');
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  const run = async (fn, okMsg) => {
    setBusy(true);
    try {
      const r = await fn();
      if (r !== 'cancelled') toast(okMsg);
    } catch (err) {
      toast(`No se pudo completar: ${err.message || err}`);
    } finally {
      setBusy(false);
    }
  };

  const onFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      setPending(await readBackupFile(file));
    } catch (err) {
      toast(err.message);
    }
  };

  return (
    <main className="screen">
      <h1 className="screen-title">Ajustes</h1>
      <p className="screen-sub">fcoabskir - Hábitos · versión {__APP_VERSION__}</p>

      <h2 className="section-title">Perfil</h2>
      <div className="card">
        <Field label="¿Cómo te llamo?">
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => name.trim() && name !== settings.name && updateSettings({ name: name.trim() })}
          />
        </Field>
        <div className="field" style={{ marginBottom: 0 }}>
          <span>Apariencia</span>
          <Segmented
            label="Apariencia"
            value={settings.theme || 'system'}
            onChange={(v) => updateSettings({ theme: v })}
            options={[
              { value: 'system', label: 'Automático' },
              { value: 'light', label: 'Claro' },
              { value: 'dark', label: 'Oscuro' },
            ]}
          />
        </div>
      </div>

      <h2 className="section-title">
        Respaldo <small>{settings.lastBackupAt ? `último: ${shortDate(todayISO(new Date(settings.lastBackupAt)))}` : 'sin respaldo aún'}</small>
      </h2>
      <div className="card stack">
        <p className="small muted" style={{ margin: 0 }}>
          Tus datos viven solo en este iPhone ({logs.length} registros). Guarda el respaldo en Archivos o iCloud Drive cada semana.
        </p>
        <button className="btn btn-primary btn-block" disabled={busy} onClick={() => run(exportJSON, 'Respaldo listo.')}>
          Exportar respaldo (JSON)
        </button>
        <button className="btn btn-block" disabled={busy} onClick={() => run(exportCSV, 'Registros exportados.')}>
          Exportar registros (CSV)
        </button>
        <button className="btn btn-block btn-ghost" disabled={busy} onClick={() => fileRef.current && fileRef.current.click()}>
          Restaurar desde un respaldo
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onFile} />
      </div>

      {!isStandalone() && (
        <>
          <h2 className="section-title">Instalar en el iPhone</h2>
          <div className="card">
            <ol style={{ margin: 0, paddingLeft: 20, lineHeight: 1.6 }}>
              <li>Abre esta página en Safari.</li>
              <li>Toca el botón Compartir.</li>
              <li>Elige «Agregar a pantalla de inicio».</li>
            </ol>
            <p className="small muted" style={{ marginBottom: 0 }}>
              Instalada, abre a pantalla completa, funciona sin internet y tus datos quedan guardados de forma permanente.
            </p>
          </div>
        </>
      )}

      <h2 className="section-title">Método</h2>
      <div className="card small" style={{ lineHeight: 1.55 }}>
        Basada en las ideas de <i>Hábitos Atómicos</i> de James Clear: identidad, las 4 leyes del cambio de conducta, la regla de los 2
        minutos y «nunca fallar dos veces».
      </div>

      <Disclaimer />

      {pending && (
        <Sheet title="Restaurar respaldo" onClose={() => setPending(null)}>
          <p>
            El respaldo tiene {pending.summary.habits} hábitos y {pending.summary.logs} registros
            {pending.summary.exportedAt ? `, del ${shortDate(todayISO(new Date(pending.summary.exportedAt)))}` : ''}.
          </p>
          <div className="alert critical">
            <span className="dot" />
            <div>Esto reemplaza todos los datos actuales de este iPhone. Exporta un respaldo antes si quieres conservarlos.</div>
          </div>
          <div className="stack" style={{ marginTop: 16 }}>
            <button
              className="btn btn-danger btn-block"
              onClick={async () => {
                await importBackup(pending.data);
                setPending(null);
                toast('Respaldo restaurado.');
              }}
            >
              Reemplazar mis datos
            </button>
            <button className="btn btn-block" onClick={() => setPending(null)}>
              Cancelar
            </button>
          </div>
        </Sheet>
      )}
    </main>
  );
}
