# ToDo List – Pruebas funcionales y no funcionales

Este repo contiene una app **ToDo** (React + Vite + Tailwind + Firebase). El trabajo de QA está organizado en **dos ramas** separadas:

* **`todo-playwright`** → Pruebas **funcionales (E2E)** con **Playwright**
* **`todo-jmeter`** → Pruebas **no funcionales** (smoke / base de carga) con **Apache JMeter**

> La rama **`main`** solo mantiene la app y este README. Cambia a cada rama para ver sus archivos de testing.

---

## Ramas

### 1) `todo-playwright` (funcionales E2E)

**Qué incluye**

* `tests/todo.spec.ts` con 5 casos: agregar (botón/Enter), evitar vacíos, toggle completo, borrar, accesibilidad básica.
* `playwright.config.ts` con `webServer` (levanta Vite Preview) y `baseURL`.

**Requisitos**

* Node 18+
* `npm i`
* `npm i -D @playwright/test`
* `npx playwright install`

**Cómo ejecutar**

```bash
# Terminal A: servir la app en 4173 (si el config no la arranca solo)
npm run build
npm run preview  # http://localhost:4173

# Terminal B: correr pruebas
npx playwright test          # headless
npx playwright test --ui     # modo UI (depuración)
npx playwright show-report   # ver reporte HTML
```

> Resultado esperado: **5/5** pruebas pasan. Reporte en `.playwright-report/`.

---

### 2) `todo-jmeter` (no funcionales)

**Qué incluye**

* `jmeter/todo_smoke.jmx` (smoke test):

  * GET `/` con recursos embebidos
  * Asserts: `200`, contiene `<div id="root">`, y tiempo ≤ umbral
* Carpetas para resultados y reportes: `jmeter/results`, `jmeter/reports` (ignorar en git)

**Requisitos**

* Java 11+
* Apache JMeter 5.6.x instalado y disponible en PATH (ej. `jmeter -v`)

**Cómo ejecutar (Windows / PowerShell)**

```powershell
# Terminal A: servir la app
npm run build
npm run preview   # http://localhost:4173

# Terminal B: smoke con timestamp (evita borrar carpetas)
mkdir -Force jmeter\results, jmeter\reports | Out-Null
$stamp = Get-Date -Format "yyyyMMdd_HHmmss"
$results = "jmeter\results\smoke_$stamp.jtl"
$report  = "jmeter\reports\smoke_$stamp"

jmeter -n -t jmeter\todo_smoke.jmx `
  -JPROTOCOL=http -JHOST=localhost -JPORT=4173 -JSMOKE_TIMEOUT_MS=3000 `
  -l $results -e -o $report
```

Abre el reporte en: `.\jmeter\reports\smoke_YYYYMMDD_HHMMSS\index.html`
Resultado esperado (CLI): `Err: 0 (0.00%)`

---

## Scripts útiles (opcionales)

Agrega a `package.json` si quieres atajos:

```json
{
  "scripts": {
    "preview:4173": "vite preview --port 4173 --strictPort",
    "jmeter:smoke": "pwsh -NoProfile -Command \"$t=Get-Date -Format 'yyyyMMdd_HHmmss'; $r='jmeter/results/smoke_'+$t+'.jtl'; $o='jmeter/reports/smoke_'+$t; mkdir -Force jmeter/results, jmeter/reports | Out-Null; jmeter -n -t jmeter/todo_smoke.jmx -JPROTOCOL=http -JHOST=localhost -JPORT=4173 -JSMOKE_TIMEOUT_MS=3000 -l $r -e -o $o\""
  }
}
```

`.gitignore` recomendado:

```
jmeter/results/
jmeter/reports/
.playwright-report/
test-results/
```

---

## Preguntas frecuentes

* **¿Por qué el smoke de JMeter no busca “To Do List”?**
  Porque **JMeter no ejecuta JavaScript**. El smoke aserta la **shell del SPA** (`<div id="root">`) y el **código 200**.

* **Puerto ocupado / app no disponible**
  Usa `--strictPort` y asegúrate de que la app está en `http://localhost:4173`, como esperan los tests.

---

## Flujo sugerido

1. Trabajar funcionales en `todo-playwright` → asegurar 5/5.
2. Trabajar no funcionales en `todo-jmeter` → smoke OK (0% errores).
3. Merge a `main` cuando ambos estén verdes.
