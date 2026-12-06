import { habitStatus } from '../src/domain/streaks.js';
import { identityShort } from '../src/domain/votes.js';
import { intentionSentence } from '../src/domain/text.js';
import assert from 'node:assert/strict';
// Hábito lun, mié, vie desde 2026-11-30 (lunes)
const h = { id:'x', name:'Dibujo', days:[1,3,5], startDate:'2026-11-30', target:{type:'count',value:3} };
const L = (date,type='done',minutes=0)=>[date,{date,type,minutes,habitId:'x'}];
// Hoy sábado 5 dic. Hecho lun 30, mié 2, vie 4 → racha 3, sin alerta
let s = habitStatus(h,new Map([L('2026-11-30'),L('2026-12-02'),L('2026-12-04')]),'2026-12-05');
assert.equal(s.streak,3); assert.equal(s.alert,'ok'); assert.equal(s.count,3); assert.equal(s.pct,1);
// Falló vie 4 → warn
s = habitStatus(h,new Map([L('2026-11-30'),L('2026-12-02')]),'2026-12-05');
assert.equal(s.alert,'warn'); assert.equal(s.lastMissed,'2026-12-04'); assert.equal(s.streak,0);
// Falló mié y vie → critical
s = habitStatus(h,new Map([L('2026-11-30')]),'2026-12-05');
assert.equal(s.alert,'critical');
// Falló vie pero recuperó sábado (no programado) → ok
s = habitStatus(h,new Map([L('2026-12-02'),L('2026-12-05')]),'2026-12-06');
assert.equal(s.alert,'ok');
// Versión 2 min cuenta en racha
s = habitStatus(h,new Map([L('2026-12-02','twoMin'),L('2026-12-04')]),'2026-12-05');
assert.equal(s.streak,2);
// Omitido = falla
s = habitStatus(h,new Map([L('2026-12-04','skipped')]),'2026-12-05');
assert.equal(s.alert,'critical');
// Hoy hecho limpia alerta
s = habitStatus(h,new Map([L('2026-12-07')]),'2026-12-07');
assert.equal(s.alert,'ok');
// Antes del inicio no cuenta como falla: hoy lunes 30 primer día
s = habitStatus(h,new Map(),'2026-11-30'); assert.equal(s.alert,'ok'); assert.equal(s.streak,0);
// Minutos semana: semana inicia lunes 30
const m = {...h, target:{type:'minutes',value:480}};
s = habitStatus(m,new Map([L('2026-11-29','done',60),L('2026-11-30','done',90),L('2026-12-02','done',120)]),'2026-12-03');
assert.equal(s.minutes,210);
assert.equal(identityShort('Soy un artista que crea.'),'artista que crea');
assert.equal(identityShort('Soy alguien que cumple lo que promete.'),'alguien que cumple lo que promete');
console.log(intentionSentence({name:'Bloque Metrics Sphere',stack:{after:'terminar de cenar'},intention:{time:'20:30',place:'mi cuarto de trabajo'}}));
console.log('Todas las pruebas pasaron');
