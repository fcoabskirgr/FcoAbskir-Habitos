import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
const URL = 'http://localhost:5173/';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport:{width:393,height:852}, deviceScaleFactor:2, isMobile:true, hasTouch:true, locale:'es-MX', timezoneId:'America/Mazatlan', colorScheme:'light', acceptDownloads:true });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => m.type()==='error' && errors.push(m.text()));
const shot = (n) => page.screenshot({ path:`/tmp/shots/${n}.png`, fullPage:true });
await page.goto(URL); await page.waitForSelector('.onb');
await shot('01-bienvenida');
await page.getByRole('button',{name:'Empezar'}).click();
await page.waitForSelector('text=1. Tus identidades'); await shot('02-identidades');
await page.getByRole('button',{name:'Siguiente',exact:true}).click();
await page.waitForSelector('text=2. Tarjeta de hábitos');
await page.fill('input[aria-label="Hora"]','22:30');
await page.fill('input[aria-label="Conducta"]','Pongo otro capítulo');
await page.getByRole('radio',{name:'– Estorba'}).click();
await page.getByRole('button',{name:'Agregar conducta'}).click();
await page.waitForSelector('text=Pongo otro capítulo'); await shot('03-tarjeta');
await page.getByRole('button',{name:'Siguiente',exact:true}).click();
await page.waitForSelector('text=3. Hábitos'); await shot('04-habitos');
// editar un hábito
await page.getByText('Estudiar Fabric').first().click();
await page.waitForSelector('.sheet'); await shot('05-editor');
await page.getByRole('button',{name:'Guardar hábito'}).click();
await page.getByRole('button',{name:'Siguiente',exact:true}).click();
await page.waitForSelector('text=4. Malos hábitos'); await shot('06-malos');
await page.getByRole('button',{name:'Siguiente',exact:true}).click();
await page.waitForSelector('text=5. Contrato'); await shot('07-contrato');
await page.getByRole('button',{name:'Firmar contrato'}).click();
await page.waitForSelector('.summary');
await shot('08-hoy');
// registro rápido
await page.getByRole('button',{name:'Marcar Estudiar Fabric como hecho'}).click();
await page.waitForSelector('.toast'); await shot('09-toast');
const toastText = await page.textContent('.toast'); console.log('TOAST:', toastText);
// hoja de registro → versión 2 min en Dibujo
await page.locator('.habit-body', {hasText:'Dibujo o pintura'}).first().click();
await page.waitForSelector('.sheet'); await page.waitForTimeout(400); await shot('10-hoja');
await page.getByRole('button',{name:'Solo la versión de 2 min'}).click();
// mal hábito
await page.locator('.bad',{hasText:'Decir sí a todo'}).getByRole('button',{name:/Lo evité/}).click();
await page.waitForTimeout(300);
console.log('TOAST2:', await page.textContent('.toast'));
await shot('11-hoy-registrado');
// persistencia
await page.reload(); await page.waitForSelector('.summary');
console.log('RING:', await page.textContent('.ring-label'));
const doneCount = await page.locator('.check.done, .check.two').count();
console.log('Registros tras recargar:', doneCount);
// pestañas
for (const [tab, n] of [['Hábitos','12-tab-habitos'],['Identidad','13-tab-identidad'],['Romper','14-tab-romper'],['Ajustes','15-tab-ajustes']]) {
  await page.getByRole('button',{name:tab, exact:true}).click(); await page.waitForTimeout(150); await shot(n);
}
// respaldo
const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button',{name:'Exportar respaldo (JSON)'}).click()]);
const json = JSON.parse(await readFile(await dl.path(),'utf8'));
console.log('Respaldo:', dl.suggestedFilename(), 'logs', json.logs.length, 'habits', json.habits.length, 'contracts', json.contracts.length, 'scorecard', json.scorecard.length);
const [dl2] = await Promise.all([page.waitForEvent('download'), page.getByRole('button',{name:'Exportar registros (CSV)'}).click()]);
console.log('CSV:\n'+ (await readFile(await dl2.path(),'utf8')));
// oscuro
await page.getByRole('radio',{name:'Oscuro'}).click();
await page.getByRole('button',{name:'Hoy',exact:true}).click(); await page.waitForTimeout(200); await shot('16-hoy-oscuro');
// sin internet
await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, {timeout:10000}).catch(()=>{});
await ctx.setOffline(true);
await page.reload(); const ok = await page.waitForSelector('.summary',{timeout:8000}).then(()=>true).catch(()=>false);
console.log('Funciona sin internet:', ok);
await ctx.setOffline(false);
console.log('Errores:', errors);
await browser.close();
