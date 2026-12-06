// Primer uso en 5 pasos: identidades, Tarjeta de hábitos, hábitos, malos hábitos y contrato.
import { useState } from 'react';
import Scorecard from '../components/Scorecard.jsx';
import HabitEditor from '../components/HabitEditor.jsx';
import BadHabitEditor from '../components/BadHabitEditor.jsx';
import ContractForm from '../components/ContractForm.jsx';
import { Field, Disclaimer } from '../components/ui.jsx';
import { IdentityList, IdentityEditor } from './Identity.jsx';
import { HabitList } from './Habits.jsx';
import { BadHabitList } from './BreakHabits.jsx';
import { updateSettings, newIdentity, newHabit, newBadHabit, newContract } from '../db/actions.js';

const TOTAL = 6;

export default function Onboarding({ data }) {
  const { settings, identities, habits, badHabits, scorecard, contracts } = data;
  const [step, setStep] = useState(Math.min(settings.onboardingStep || 0, TOTAL - 1));
  const [name, setName] = useState(settings.name || '');
  const [editIdentity, setEditIdentity] = useState(null);
  const [editHabit, setEditHabit] = useState(null);
  const [editBad, setEditBad] = useState(null);
  const [contract] = useState(() => contracts[0] || newContract());

  const go = async (next) => {
    const patch = { onboardingStep: next };
    if (step === 0 && name.trim()) patch.name = name.trim();
    await updateSettings(patch);
    setStep(next);
    window.scrollTo(0, 0);
  };
  const finish = () => updateSettings({ onboarded: true, onboardingStep: TOTAL, ...(name.trim() ? { name: name.trim() } : {}) });

  return (
    <div className="onb">
      <div className="onb-progress" aria-label={`Paso ${step} de ${TOTAL - 1}`}>
        {Array.from({ length: TOTAL }, (_, i) => (
          <i key={i} className={i <= step ? 'on' : ''} />
        ))}
      </div>

      {step === 0 && (
        <>
          <div className="hero">
            <div className="brand">fcoabskir · Hábitos</div>
            <h1 style={{ marginTop: 8 }}>Cada acción es un voto por la persona que quieres ser.</h1>
            <p>
              Basada en <i>Hábitos Atómicos</i>: mejoras del 1 % que se acumulan. En 5 pasos dejamos listos tus hábitos de Metrics Sphere y de
              recarga personal.
            </p>
          </div>
          <Field label="¿Cómo te llamo?">
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />
          </Field>
          <Disclaimer />
        </>
      )}

      {step === 1 && (
        <>
          <h1>1. Tus identidades</h1>
          <p className="lead">
            Empieza por quién quieres ser, no por lo que quieres lograr. Cada hábito que cumplas será un voto por estas frases. Toca una para
            editarla.
          </p>
          <IdentityList identities={identities} onEdit={(i) => setEditIdentity({ identity: i, isNew: false })} />
          <button className="btn btn-ghost btn-block" style={{ marginTop: 8 }} onClick={() => setEditIdentity({ identity: newIdentity(), isNew: true })}>
            Agregar identidad
          </button>
        </>
      )}

      {step === 2 && (
        <>
          <h1>2. Tarjeta de hábitos</h1>
          <p className="lead">
            Antes de cambiar, hazlo visible. Anota lo que haces en una tarde y noche normales y califícalo: + te ayuda, – te estorba, = neutral.
            Puedes completarla después en Identidad.
          </p>
          <Scorecard items={scorecard} />
        </>
      )}

      {step === 3 && (
        <>
          <h1>3. Hábitos y su versión de 2 minutos</h1>
          <p className="lead">
            Cada hábito tiene una intención («después de…, a las…, en…») y una versión mínima. Revisa horarios y metas; toca uno para ajustarlo.
          </p>
          <HabitList habits={habits} onEdit={(h) => setEditHabit({ habit: h, isNew: false })} />
          <button
            className="btn btn-ghost btn-block"
            style={{ marginTop: 8 }}
            onClick={() => setEditHabit({ habit: newHabit(habits.length + 1), isNew: true })}
          >
            Agregar hábito
          </button>
        </>
      )}

      {step === 4 && (
        <>
          <h1>4. Malos hábitos</h1>
          <p className="lead">Para romperlos se invierten las 4 leyes: invisible, poco atractivo, difícil e insatisfactorio. Toca uno para ajustarlo.</p>
          <BadHabitList badHabits={badHabits} onEdit={(b) => setEditBad({ bad: b, isNew: false })} />
          <button
            className="btn btn-ghost btn-block"
            style={{ marginTop: 8 }}
            onClick={() => setEditBad({ bad: newBadHabit(badHabits.length + 1), isNew: true })}
          >
            Agregar mal hábito
          </button>
        </>
      )}

      {step === 5 && (
        <>
          <h1>5. Contrato (opcional)</h1>
          <p className="lead">
            Un compromiso con testigo y consecuencia vuelve visible el costo de fallar. Puedes dejar testigo y consecuencia «Por definir».
          </p>
          <ContractForm contract={contract} habits={habits} badHabits={badHabits} name={name || settings.name} onSaved={finish} />
        </>
      )}

      <div className="onb-foot">
        <div className="onb-foot-inner">
          {step > 0 && (
            <button className="btn" onClick={() => go(step - 1)}>
              Atrás
            </button>
          )}
          {step < TOTAL - 1 ? (
            <button className="btn btn-primary" disabled={step === 0 && !name.trim()} onClick={() => go(step + 1)}>
              {step === 0 ? 'Empezar' : step === 2 && scorecard.length === 0 ? 'Omitir por ahora' : 'Siguiente'}
            </button>
          ) : (
            <button className="btn btn-primary" onClick={finish}>
              Omitir y empezar
            </button>
          )}
        </div>
      </div>

      {editIdentity && <IdentityEditor identity={editIdentity.identity} isNew={editIdentity.isNew} onClose={() => setEditIdentity(null)} />}
      {editHabit && <HabitEditor habit={editHabit.habit} isNew={editHabit.isNew} identities={identities} onClose={() => setEditHabit(null)} />}
      {editBad && (
        <BadHabitEditor bad={editBad.bad} isNew={editBad.isNew} identities={identities} habits={habits} onClose={() => setEditBad(null)} />
      )}
    </div>
  );
}
