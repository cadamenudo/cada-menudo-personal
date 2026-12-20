# Cada Menudo Personal · propuesta navegable

Versión personal de Cada Menudo (computadora y móvil), hecha para validar pantallas y facilidad de uso.
Todos los datos son de ejemplo y viven en memoria: se reinician al recargar.

## Dos formas de usarla

### 1. Versión HTML (sin instalar nada)
Está en `docs/index.html`. Es un solo archivo con todo incluido (estilos, logo y lógica) y se navega con direcciones
tipo `index.html#/movimientos`. Hay dos formas de verla:
- **En el navegador, desde GitHub:** activa GitHub Pages en el repositorio (Settings → Pages → Deploy from a branch →
  rama `main`, carpeta `/docs`). GitHub da una dirección pública para abrirla. Ojo: esa dirección la puede ver cualquiera
  que la tenga, aunque el repositorio sea privado, y en repositorios privados Pages requiere un plan de pago de GitHub.
- **Sin publicar nada:** descarga `docs/index.html` (botón de descarga en GitHub) y ábrelo con doble clic.

- Necesita internet solo para la tipografía DM Sans.
- En esta versión «Tu opinión cuenta» (Ayuda) abre el correo a tech@cadamenudo.com en lugar de guardar el comentario.
- Es una copia del 16 dic 2026: no se regenera sola con los cambios posteriores del código.

### 2. Código fuente (para desarrollar)
Requisitos: Node 20+ y npm (o Bun).

```sh
git clone https://github.com/cadamenudo/cada-menudo-personal.git
cd cada-menudo-personal
npm install
npm run dev            # http://localhost:8080
npm test               # pruebas de las reglas (vitest)
npm run build          # versión de producción
```

El archivo `.env` del repositorio solo trae direcciones y claves públicas del backend de la propuesta (hace falta para enviar
opiniones desde Ayuda). Para apuntar a otro backend, usa `.env.example` como plantilla. No subas claves privadas.

## Cómo trabajar con este repositorio
- Está sincronizado con el proyecto en Lovable en los dos sentidos: lo que se cambia en Lovable llega aquí como commits,
  y lo que se sube a la rama principal (`main`) aparece en Lovable.
- Solo se sincroniza la rama principal. Trabaja en ramas y pull requests, y fusiona a `main` cuando esté listo.
- No reescribas el historial de `main` (force-push, rebase o squash): Lovable reemplazaría su versión por la del repositorio.
- No edites a mano `src/routeTree.gen.ts`, `bun.lock` ni los tipos generados del backend.

Stack: TanStack Start (React 19 + TypeScript), Tailwind CSS 4, Radix UI, lucide-react, write-excel-file.

## Mapa del código
| Ruta | Qué hay |
| --- | --- |
| `src/routes/` | Una pantalla por archivo: `index` (Inicio), `movimientos`, `registrar`, `analisis`, `metas`, `mas`, `categorias`, `presupuesto`, `familia`, `recordatorios`, `perfil`, `suscripcion`, `ayuda`, `terminos`, `privacidad`. |
| `src/routes/__root.tsx` | Marco común; periodo (`periodo`, `mes`, `desde`, `hasta`) y persona (`persona`) viajan en la dirección. |
| `src/components/personal/demo.tsx` | Estado de ejemplo compartido (movimientos, metas, presupuesto, familia, recordatorios, moneda). Aquí se conectaría el backend real. |
| `src/components/personal/*.ts` | Reglas puras con pruebas: `periods`, `movements`, `categories`, `budgets`, `analysis`, `people`, `goals`, `reminders`, `dictation`, `currencies`, `export`, `feedback`. |
| `src/components/personal/shell.tsx` | Menú lateral, barra superior y navegación móvil. |
| `src/styles.css` | Diseño (violeta, DM Sans, tarjetas). |
| `src/test/` | Pruebas automáticas. |
| `drizzle/` | Tabla `feedback_submissions` (opiniones de Ayuda). |
| `AGENTS.md` | Decisiones técnicas y reglas del producto. |
| `roadmap.md` | Lo hecho y lo pendiente. |

## Notas para el equipo
- El logo oficial transparente está en `docs/personal-logo.png` y se incluye en el HTML. La app lo sirve desde el almacenamiento de Lovable (`src/assets/personal-logo-transparente.png.asset.json`). Fuera de Lovable no carga:
  copia `docs/personal-logo.png` a `src/assets/` y cambia el import en `src/components/personal/shell.tsx` por
  `import personalLogo from "../../assets/personal-logo.png"` usando `personalLogo` como `src`.
- Hoy la fecha de la propuesta es fija (`TODAY` en `periods.ts`, 15 dic 2026) para que los ejemplos tengan sentido.
- Pendiente para la versión real: cuentas e invitaciones reales, guardar datos y recibos, avisos de recordatorios por correo o mensaje.
