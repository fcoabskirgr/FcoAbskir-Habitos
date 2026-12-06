# fcoabskir - Hábitos

App personal de hábitos basada en *Hábitos Atómicos* (James Clear). Es una PWA para iPhone: se instala desde Safari, funciona sin internet y guarda los datos solo en el teléfono (IndexedDB).

## Qué incluye (Fase 2)

- Primer uso en 5 pasos: identidades, Tarjeta de hábitos, hábitos con versión de 2 minutos, malos hábitos y contrato.
- Hoy: registro de un toque, «nunca fallar dos veces», rachas, progreso semanal, malos hábitos (lo evité / recaí) y votos por identidad.
- Hábitos, Identidad, Romper y Ajustes, con editores completos.
- Respaldo JSON, exportación CSV y restauración.
- Modo claro y oscuro con la marca Metrics Sphere (Montserrat, Inter, #0A1A2F, #1F6FEB).

Fase 3: registro con texto o dictado, revisión semanal con gráficos, diario, hitos y eventos de Calendario (.ics).

## Publicar

**Opción rápida (Netlify Drop):** abre https://app.netlify.com/drop con tu sesión iniciada y arrastra la carpeta `dist`.

**Desde el código:**

```bash
npm install
npm run build      # genera dist/
npm run dev        # compila y sirve en http://localhost:5173
```

Con el repositorio en GitHub, Netlify compila solo con `netlify.toml` (`npm run build`, publica `dist`).

## Instalar en el iPhone

Abre la URL en Safari → Compartir → «Agregar a pantalla de inicio».

## Estructura

```text
src/
  db/        base de datos local, datos iniciales, acciones, respaldo
  domain/    fechas, rachas y «no fallar 2 veces», votos, textos
  hooks/     carga de datos y fecha de hoy
  components/ interfaz reutilizable y editores
  screens/   Onboarding, Hoy, Hábitos, Identidad, Romper, Ajustes
  sw.js      service worker (modo sin internet)
scripts/     íconos y pruebas
```

Pruebas: `node scripts/test-domain.mjs` (lógica) y `node scripts/e2e.mjs` (navegador, requiere `npm run dev` en otra terminal y Playwright).

App de seguimiento personal; no sustituye orientación médica ni profesional. Fuentes Montserrat e Inter bajo licencia SIL OFL (ver `public/fonts`).
