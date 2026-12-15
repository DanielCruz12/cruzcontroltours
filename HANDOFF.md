# HANDOFF — Cruz Control Tours (Next.js)

Contexto acumulado del proyecto para continuar el trabajo sin volver a preguntar.
**Actualiza este archivo al terminar cada sesión.**

Última actualización: 2026-12-15

## Stack

- **Next.js 16.3.8** (App Router + Turbopack) — ⚠️ Este Next.js tiene breaking changes: leer las guías en `node_modules/next/dist/docs/01-app/` ANTES de escribir código.
- React 19.2.8, TypeScript, **Tailwind CSS v4** (config CSS-first con `@theme` en `app/globals.css`), pnpm.
- Estructura:
  - `app/` — layout, página home (`page.tsx`) y `/tours`
  - `components/` — Header, Hero, TourSearch, PopularToursSection, OtherToursSection, TourCard, TeamSection, GallerySection, CtaSection, ScrollToTop, Footer, icons
  - `lib/tours.ts` — catálogo estático de tours (9 tours: 5 populares + 4 otros)
  - `lib/team.ts` — testimonios "What our clients say" (⚠️ contenido ilustrativo temporal)
  - `lib/gallery.ts` — galería "Momentos inolvidables" (⚠️ fotos temporales Unsplash, verificadas)
  - `public/` — `logocruztours.png` y `videos/1.mp4`, `2.mp4`, `3.mp4`
- Orden de la home: Hero → Tours populares (con buscador) → **TeamSection → Otras opciones → GallerySection** → (main) → CtaSection → Footer. La galería separa a "Otras opciones" del CTA y el equipo no queda unido al CTA (el usuario pidió ambas cosas).

## Decisiones tomadas (NO volver a preguntar)

- **Escala global**: `zoom: 0.8` en `html` a partir de 768px (`app/globals.css`). El usuario validó el diseño con zoom al 80% en Chrome. Para ajustar el tamaño general del sitio se cambia ese valor (p. ej. 0.85). En móvil (<768px) se mantiene 100% para legibilidad.
- **Color `charcoal`**: no existe por defecto en Tailwind v4 — se definió `--color-charcoal: #2a2a2a` en `@theme` (antes TODAS las clases `*-charcoal*` no generaban CSS: hero sin fondo, overlays sin degradado, etc.).
- **Paleta azul oficial (solo light mode)** — ver la sección "Paleta azul oficial" más abajo. Sustituye la decisión anterior de marca negra (sesión 9): `brand` y `primary` ahora son azul profundo `#0082B6`.
- **Cards de tours del mismo tamaño**: grids unificados a `md:3 / xl:4` columnas en todas las secciones (se eliminó `2xl:5` que hacía las cards populares más chicas que las otras) + altura fija de 2 líneas para el nombre (`min-h-[2.75em]`) y ubicación con `truncate` en `TourCard`.
- **Buscador**: `TourSearch` superpuesto al hero con `-mt-32 md:-mt-40` y **tarjeta blanca sólida** (rediseño de la sesión 22): `bg-white` + `shadow-xl shadow-charcoal/10` + `ring-ink/5`, título "Encuentra tu tour" arriba, campos blancos con borde `ink/15` y foco `sky-deep`, iconos de etiqueta en `sky`, botón `bg-sky-deep` con hover `sky`. Sustituye al glassmorphism anterior (cristal blanco translúcido con inputs transparentes).

## Paleta azul oficial (solo light mode)

- Paleta: azul cielo `#3AA8DF`, azul claro `#64C4EF`, azul profundo `#0082B6`, azul pálido `#BBD8EB`, blanco, negro y gris `#444444`. **La paleta roja queda reservada para un futuro dark mode** — no implementarlo todavía.
- Tokens en `@theme` (`app/globals.css`): `sky`, `sky-light`, `sky-deep`, `sky-pale` + tokens semánticos remapeados: `brand` y `primary` = azul profundo, `surface` = blanco, `ink` = negro, `ink-soft` = gris #444, `charcoal` = negro (hero, overlays y sombras). Se eliminaron `navy`, `azure` y `primary-dark`.
- Reglas de uso: fondos blancos (azul pálido solo en hovers, placeholders y estados activos), botones principales/acciones en azul profundo, iconos/etiquetas/destacados en azul cielo o claro, footer negro con acentos azul cielo.
- Contraste: blanco sobre azul profundo = 4.3:1 (pasa AA en texto grande; es el techo que permite la paleta — el azul profundo es el azul más oscuro disponible), azul cielo sobre negro = 7.9:1, gris sobre blanco = 9:1. En franjas `bg-sky-deep`/`bg-brand` el outline de foco pasa a blanco (regla en globals.css).

## Hero con videos (components/Hero.tsx)

- Videos locales `/videos/1.mp4`, `2.mp4`, `3.mp4` (el usuario pidió exactamente estos).
- **Crossfade, no carrusel**: dos capas `<video>` superpuestas; la capa trasera se funde a opacidad 1 mientras la delantera baja a 0 (1.2s, `CROSSFADE_MS`). Sin flechas ni desplazamiento.
- Arquitectura: la capa 0 lleva escenas pares y la capa 1 las impares; el cambio de `src` **siempre ocurre en la capa oculta** (nunca se recrean elementos, sin parpadeos). Todo el motor de secuencia vive en un solo `useEffect` de montaje con un único juego de temporizadores.
- Tiempos: escena de 10s (`SCENE_MS`), precarga del siguiente 2s antes (`PREP_MS`), timeout de 5s (`READY_TIMEOUT_MS`) → si el video no está listo se muestra la imagen de respaldo y el ciclo continúa. Los videos usan `muted + playsInline + loop` y `preload="metadata"` en la capa oculta (nunca se descargan todos a la vez).
- **Imagen de respaldo / de carga**: foto de Unsplash como capa base debajo de los videos. Se ve: mientras carga el primer video (entra con fade-in al primer evento `playing`), sin JavaScript, con `prefers-reduced-motion`, en conexiones `saveData`/`slow-2g`, o si un video falla/tarda (con reintento en cada ciclo).
- Config `SCENES` en el propio archivo: `src`, `mobileSrc` opcional (aún NO existen los archivos móvil — colocar p. ej. `/videos/1-mobile.mp4`), `position` (punto focal de `object-position`).
- Duración natural: `1.mp4` ≈ 8s; `2.mp4` y `3.mp4` son MP4 fragmentados (moof/mdat) sin duración confiable en metadatos → por eso se usa duración fija por escena.

## Estado actual del proyecto

- El buscador filtra solo los tours populares de la home (por `destination`, hoy genérico "El Salvador" para los del backend).
- La home (populares + otras opciones) lista tours del backend vía `toursSlice` + `toCardTour()` (solo `active`; sin fotos: placeholder "Foto próximamente") y **TEMPORALMENTE** cae al catálogo estático de `lib/tours.ts` cuando el backend no aporta nada. `/tours` sigue con el catálogo estático.
- Datos de equipo (`TeamTimelineSection`), testimonios (`lib/team.ts`), "Otros servicios" (`CapabilitiesSection`), galería (`lib/gallery.ts`) y todas las fotos son **temporales** (Unsplash / contenido ilustrativo): pendiente backend/fotos/testimonios/equipo reales.
- Selector de idioma: EN marcado "Pronto" (deshabilitado) en `Header.tsx`.
- Footer usa datos de contacto reales (sesión 2): dirección, WhatsApp +503 6050 3161 y correo.

## Pendientes / recomendaciones

- ⚠️ **`2.mp4` pesa 79.5 MB** — comprimir/re-encodificar (H.264, ~1080p, 2–4 Mbps). Hoy se descarga por streaming solo cuando toca su turno, pero en móvil gasta muchos datos. (`1.mp4` = 2.7 MB, `3.mp4` = 16 MB.)
- Reemplazar la imagen de respaldo de Unsplash por fotografía propia.
- Crear versiones `mobileSrc` livianas de los videos si importa el dato móvil.

## Comandos

```bash
npm run dev     # desarrollo
npm run build   # build de producción (verifica tipos)
npm start       # servir el build
npm run lint    # eslint
```

## Puertos y enlace (front + panel + backend)

- Front: **3000** (`next dev`), Panel: **3001** (`next dev -p 3001`), Backend: **3002** (`/api/v1`).
- Front y panel usan la misma variable `NEXT_PUBLIC_API_URL=http://localhost:3002/api/v1` y el mismo contrato (`{ data }`, errores `{ message }`, DELETE → 204).
- El backend acepta ambos orígenes en `CORS_ORIGINS` (`http://localhost:3000,http://localhost:3001`).
- Tabla `customers` compartida: el formulario `/contacto` la escribe, la bandeja `/mensajes` y la tabla `/panel/clientes` del panel la leen/borran. El backend la devuelve ordenada por `createdAt` DESC.
- Cada proyecto tiene su `HANDOFF.md` en su raíz: este archivo (front), `nodejs-cruzcontroltours/HANDOFF.md` (backend) y `panel-cruzcontroltours/HANDOFF.md` (panel).

## Historial de sesiones

### 2026-11-23 — blog: detalle, listado y lectura del backend

1. Nuevo `lib/blog.ts`: catálogo estático de 6 artículos de turismo (español, con `relatedTourSlug`) + helpers `formatPostDate`, `readingMinutes`, `slugify`, `apiPostSlug` (`titulo-<uuid>`, mismo patrón que tours del backend), `extractApiPostId` y `sanitizePostHtml` (espejo sin DOM del `sanitize-html` del panel: quita etiquetas peligrosas, `on*`, `javascript:` y fuerza `target="_blank"`).
2. Nuevas `/blog` (listado: mezcla publicados del panel + estáticos ordenados por fecha, fail-soft si el backend cae) y `/blog/[slug]` (detalle: resuelve estático primero y luego backend por sufijo UUID; hero con foto, meta fecha/lectura, contenido, aside con tour relacionado o tarjeta genérica de WhatsApp, 3 relacionados). Nuevo `components/BlogCard.tsx` reutilizable (listado, relacionados y home).
3. `BlogSection` del home ahora usa el catálogo real, textos en español y enlaza a `/blog` y `/blog/[slug]` (antes apuntaba a `/tours` con artículos de ejemplo en inglés). Nuevo `lib/api/posts.ts` (`ApiPost` + `listPosts`/`getPost`); `next.config.ts` permite `*.amazonaws.com` (portadas S3 del panel); estilos `.rich-text-content` en `globals.css` con la paleta del sitio.
4. El asistente corrió build (OK: 6 rutas `/blog/[slug]` prerenderizadas + `/blog`) y eslint (limpio en archivos nuevos; quedan errores pre-existentes en `*-verify.tmp.cjs` y warnings pre-existentes). NOTA: el usuario corre lint/build/tsc/migraciones/tests (no volver a correrlos).

### 2026-11-18 (3) — home conectada al slice de tours del backend

1. Nuevo `lib/tour-adapters.ts`: `toCardTour()` mapea `ApiTour` al shape de las cards (valores temporales porque el backend no los trae: destino/ubicación "El Salvador", categoría "Aventura", `image` vacía, duración desde `durationDays`, `price` a número). `POPULAR_TOUR_COUNT = 5`: los 5 primeros activos van a populares, el resto a "otras opciones".
2. Nuevos `components/ToursLoader.tsx` (dispara `fetchTours` una vez, sin UI) y `components/ToursSkeleton.tsx` (esqueleto con la misma retícula). `PopularToursSection` y `OtherToursSection` leen del store (sin props); solo muestran tours `active`. Populares tiene estados carga/error-con-reintento/vacío; Otras se oculta si falla o no sobran tours. `page.tsx` monta el loader y las secciones sin props.
3. `TourCard`: si `tour.image` está vacía muestra placeholder ("Foto próximamente" + `ImageIcon` nuevo en `icons.tsx`) sobre el fondo `sky-pale` existente. `/tours` sigue con el catálogo estático.
4. Verificación headless (`tours-verify.tmp.cjs` en la raíz, 30/30 PASS): store+thunk+adapter+componentes reales con fetch mockeado — loading con skeleton en ambas secciones, error con reintento (y recuperación re-despachando), vacío, solo `active`, split 5 populares/1 resto, placeholder sin foto, precio `45.00→$45`, duración singular/plural y destino en el buscador; 20 renders seguidos a ~9ms. El submit del buscador (filtrado interactivo) solo se puede probar en navegador.
5. ⚠️ tsc directo y eslint bloqueados por el sandbox (EPERM en `@types/node/index.d.ts`, `react-dom/server*` y archivos de eslint — pre-existente, pasa también sin mis cambios). Con `tsconfig.verify.json` (`types: [react, react-dom]`) el único error es el `process` pre-existente de `lib/api/client.ts` (archivo no tocado); cero errores en los archivos nuevos/editados. `tsconfig.verify.json` y el harness quedan en la raíz para re-correr/borrar. Falta `npm run build` y `npm run lint` del usuario.

### 2026-11-18 (2) — slice de solo-listado de tours en el front

1. Nuevos `lib/api/tours.ts` (tipo `ApiTour` + `listTours()` contra `GET /tours`; `price` llega como string por ser numeric) y `lib/store/toursSlice.ts` (thunk `fetchTours` + estado `items/listStatus/listError`, sin CRUD). El tipo se llama `ApiTour` para no chocar con el `Tour` del catálogo estático de `lib/tours.ts`.
2. `store.ts` registra `tours` junto a `customers`. Ningún componente usa el slice todavía: la home y `/tours` siguen mostrando el catálogo estático.
3. ⚠️ No se corrió build, tsc ni lint (el usuario lo hace). Verificación solo por lectura (sin imports colgando ni choques con `lib/tours.ts`).

### 2026-11-18 — quitados los slices de tours del front

1. Borrados `lib/store/toursSlice.ts` y `lib/api/tours.ts` (ningún componente usaba sus thunks; solo estaban registrados en el store). `store.ts` queda solo con `customers` (formulario `/contacto` + bandeja `/mensajes`).
2. El CRUD de tours vive ahora en el panel (`/panel/tours` con su propio `toursSlice` + `tour-service`). El front sigue mostrando el catálogo estático de `lib/tours.ts` (9 tours, sin cambios).
3. ⚠️ No se corrió build, tsc ni lint (el usuario lo hace). Verificación solo por lectura (sin imports colgando de `toursSlice`/`api/tours`).

### 2026-11-17 (4) — fix TS2307 en `import "./globals.css"`

1. Nuevos `css.d.ts` (front en raíz, panel en `src/types/`): `declare module "*.css";`. El panel lo necesita porque su Next 15.1.11 no trae esa declaración (Next 16 sí); en el front queda como respaldo. Cubiertos por el `**/*.ts` de cada tsconfig.

### 2026-11-17 (3) — enlace front + panel + backend

1. Sin cambios de código en el front: `lib/api/` + `NEXT_PUBLIC_API_URL` ya apuntaban al backend y siguen iguales.
2. Backend: `GET /customers` ahora ordena por `createdAt` DESC (la bandeja `/mensajes` muestra lo más reciente primero sin cambios); `.env.example` documenta qué puerto es cada consumidor.
3. Panel enlazado al mismo backend y limpio: solo tabla de clientes (`/panel/clientes`), rebranding a Cruz Control Tours y puerto 3001 (detalle en su `HANDOFF.md`; fusionado con los fixes de la sesión paralela: `customer-table.tsx`, cookie `Secure` solo en https).
4. Creados `HANDOFF.md` de backend y panel; agregada la sección "Puertos y enlace" a este archivo.

### 2026-11-17 (2) — corrección de errores del repo (sin tsc/build/lint/migraciones)

1. Front: `TeamSection.tsx` — `text-md` (clase inexistente en Tailwind, no generaba CSS) → `text-sm`. Era el pendiente anotado en la sesión 21.
2. Backend: `tour-routes.ts` — `price` como string ahora se valida numérico (`/^\d+(\.\d{1,2})?$/` + positivo) para devolver 400 en vez de un 500 de Postgres; `README.md` — scripts `db:generate`/`db:migrate` inexistentes → `dz:gen`/`dz:mig` reales.
3. Panel (otra sesión lo migró de eventos/noticias a clientes en paralelo): creado `customer-table.tsx` faltante (la página `/panel/clientes` lo importaba y no existía), nav apunta a `/panel/clientes`, login redirige a `/panel/clientes` y la cookie `Secure` ahora es solo en https (en localhost impedía persistir la sesión).
4. No se corrió tsc, build, tests ni migraciones (indicación del usuario); eslint tampoco pudo correrse (el sandbox bloquea `node_modules` con EPERM). Verificación solo por lectura.

### 2026-11-17 — formulario de contacto, bandeja de mensajes y slices Redux

1. **Capa API** (`lib/api/`): `client.ts` (fetch tipado, base `NEXT_PUBLIC_API_URL` con fallback a `http://localhost:3002/api/v1`, desenvuelve `{ data }`, `ApiError`/`toErrorMessage`), `customers.ts` (CRUD contra `POST/GET /customers`, `GET/DELETE /customers/:id`) y `tours.ts` (CRUD contra `/tours`; `price` llega como string por ser numeric).
2. **Slices Redux** (`lib/store/`): `customersSlice.ts` (thunks `fetchCustomers`, `createCustomer`, `removeCustomer` + `resetSubmit`), `toursSlice.ts` (`fetchTours`, `createTour`, `updateTour`, `removeTour` + `resetSave`), `store.ts`, `hooks.ts` (`useAppDispatch`, `useAppSelector`, `useAppStore`). Deps nuevas en `package.json`: `@reduxjs/toolkit ^2.5.0`, `react-redux ^9.2.0` (falta `npm install`).
3. **Componentes**: `ContactForm.tsx` (valida igual que el `customerSchema` del backend: nombre/teléfono/correo requeridos, mensaje opcional máx. 2000; pantalla de éxito), `CustomerMessages.tsx` (bandeja con GET + DELETE con confirmación en dos pasos), `Providers.tsx` (monta el store en `app/layout.tsx`), iconos `SendIcon`/`TrashIcon` en `icons.tsx`.
4. **Páginas**: `/contacto` (formulario + tarjeta de contacto directo) y `/mensajes` (bandeja interna, `robots: noindex`, fuera del nav). Nav "Contacto" ahora apunta a `/contacto`. `.env` + `.env.example` nuevos con `NEXT_PUBLIC_API_URL`.
5. ⚠️ No se corrió `tsc`, build, lint ni migraciones (el usuario lo hace). Pendiente: `npm install` en el front y proteger `GET/DELETE /customers` con auth en el backend (TODO ya anotado en `customer-routes.ts`).

### 2026-10-25 (22) — buscador del inicio rediseñado (tarjeta blanca sólida)

1. `components/TourSearch.tsx`: al usuario no le gustaba el glassmorphism anterior. De 3 opciones mostradas eligió la **tarjeta blanca sólida**: panel `bg-white` con sombra suave y anillo sutil, título "Encuentra tu tour" arriba, grid destino/fecha/personas con campos blancos de borde `ink/15` y foco `sky-deep` (el date lleva `[color-scheme:light]`), etiquetas con iconos `sky` y botón azul profundo (`hover:bg-sky`). Sin dividers ni blur. Lógica intacta: filtros por destino, scroll a `#tours`, `id="destinos"` (el footer enlaza ahí).
2. Build de producción y lint verificados (100 % limpio).

### 2026-10-25 (21) — datos del miembro anclados a las flechas

1. `components/TeamSection.tsx`: se agregó `justify-end` a las figuras apiladas del slider. Como la celda del grid la define el mensaje más largo, antes el avatar/nombre/cargo "flotaban" según el largo del mensaje activo y quedaban lejos de las flechas con mensajes cortos. Ahora foto + nombre + cargo quedan **anclados abajo, pegados a los controles** sin importar el tamaño del mensaje (el mensaje crece hacia arriba).
2. ⚠️ Cambios del usuario en esta sesión (no revertir): `Footer.tsx` volvió a **fondo negro** (la versión de la sesión 10: logo sin panel, textos blancos) — la decisión de footer blanco de la sesión 17 quedó anulada; `lib/guides.ts` quedó con **una sola guía** (Ruta de las Flores); en `TeamSection` el nombre quedó `text-2xl sm:text-base` y el cargo usa `text-md` (⚠️ `text-md` no existe en Tailwind — la clase no genera CSS; ofrecer cambiarla a `text-sm` si el usuario quiere).
3. Build de producción y lint verificados (100 % limpio).

### 2026-10-25 (20) — avatar del equipo más grande

1. `components/TeamSection.tsx`: avatar del miembro más grande — foto `size-16 sm:size-20` (64/80 px, Image 80×80) e iniciales con el mismo tamaño (`size-16 sm:size-20`, `text-xl sm:text-2xl`). Nota: el usuario ajustó por su cuenta la sección (quitó el título "Nuestro equipo", `min-h-[90vh]`, frase a `text-3xl` con comillas `&quot;`, `pt-10 pb-5` en el figcaption) — no revertir.
2. Build de producción y lint verificados (100 % limpio).

### 2026-10-25 (19) — TeamSection rediseñada como composición compacta centrada

1. `components/TeamSection.tsx` rediseñado siguiendo una referencia visual (título → testimonio → avatar → nombre/cargo → controles, todo centrado en vertical y horizontal; se mantiene el `min-h-screen`):
   - **Título** "Nuestro equipo": de `text-2xl sm:text-4xl extrabold` a `text-xl font-bold sm:text-3xl` (tamaño moderado) con menos margen inferior (`mt-6 sm:mt-8`).
   - **Testimonio**: de `text-2xl sm:text-3xl lg:text-4xl` a `text-lg sm:text-xl` (18–20px móvil / 20px desktop), `leading-relaxed`, ancho controlado `max-w-2xl`; comillas decorativas `font-script` más sutiles (`text-2xl sm:text-3xl`, `sky-light/80`).
   - **Avatar**: 44px móvil / 52px desktop (`size-11 sm:size-13`, Image 52×52); nombre bold + cargo más compacto (`mt-0.5`, `gap-2.5`); separación testimonio→datos reducida (`mt-5 sm:mt-6`).
   - **Controles**: las flechas dejaron de ir en los extremos de la sección en `lg+` (se eliminaron los bloques absolutos); ahora flechas a los lados + indicadores centrados entre ellas **en todos los tamaños**, justo debajo de la persona (`mt-5 sm:mt-6`, `gap-3 sm:gap-5`). Botones más discretos: `size-9 sm:size-10`, `bg-white/10`, `ring-white/20`, icono `size-4`, hover `sky-light/40`.
   - Indicadores intactos: puntos `h-2.5`, activo = cápsula blanca `w-7`. Sin tarjetas, bordes ni sombras; fondo `bg-sky-deep` y lógica del carrusel (autoplay 6s, pausa con hover/foco, fundidos, `prefers-reduced-motion`, a11y) sin cambios.
2. Build de producción y lint verificados (100 % limpio).

### 2026-10-25 (18) — galería sin espacios en blanco: más fotos y recorrido acotado

1. **Causa de los huecos blancos**: las filas usaban `min-w-[calc(100%+400px)]` + `md:justify-center`, así que si el contenido era más angosto que el ancho forzado quedaba centrado y al desplazarse se veía blanco en los extremos. Solución:
   - Se quitaron `min-w`, `justify-center` y los paddings de las filas: ahora la fila tiene el ancho natural del contenido y desborda por la derecha.
   - **Base `-shift`**: el transform ahora es `translate3d(t × dirección × shift − shift)` — cada fila arranca pre-desplazada a la izquierda (base −shift) y recorre de 0 a −2shift. Así el viewport queda cubierto por fotos en **todo** el recorrido, en ambos extremos (pares ←, impares →, igual que antes).
   - El `shift` se mide del contenido real: `min(travel, (scrollWidth − clientWidth)/2)` — si las fotos no desbordan, la fila queda estática. Sin huecos en ningún tamaño de pantalla.
2. **Más fotos en todas las filas** (32 en total: 10/12/10): fila 1 +4 (orillas del lago, cascada en la montaña, senderos con niebla, atardecer en la costa), fila 2 +2 (café de la finca, caminata en grupo), fila 3 +4 (niebla en la cumbre, paseo entre cafetales, rocas del Pacífico, vista desde la cumbre). 10 IDs Unsplash nuevos **verificados HTTP 200** (verificados también y libres: photo-1468581264429, photo-1508739773434, photo-1528605248644, photo-1495474472287).
3. **Recorridos más suaves** (el usuario pidió que no se desplacen demasiado): `travel` 240/320/200 → **140/160/120** px.
4. Nota: el usuario ajustó por su cuenta el header de la galería (`text-start` sin `mx-auto`) y quitó `justify-center`/`bg-white` de la sección — no revertir.
5. Build de producción y lint verificados (100 % limpio).

### 2026-10-25 (17) — rediseño estilo framer.university, fondos blancos y secciones nuevas

1. **Fondos negros eliminados** (el usuario dijo que el negro no es la paleta): `GallerySection` pasó de `bg-black` a **blanco** (título `text-ink`, descripción `text-ink-soft`, tarjetas `bg-sky-pale` + `ring-ink/10`) y el `Footer` pasó a blanco con borde superior (`border-ink/10`): textos `ink-soft`, encabezados e iconos `sky-deep`, redes `bg-ink/5 ring-ink/10`, copyright `ink-faint`. ⚠️ El **logo es claro**, así que ahora vive dentro de un panel `rounded-2xl bg-sky-deep` (azul de paleta, no negro). El hero (video), el CTA (azul) y el lightbox (`bg-black/90`, overlay, no fondo de sección) quedaron como estaban. En `globals.css` la regla de foco azul cielo sobre negro ahora cubre también `[class*="bg-black/"]` (lightbox).
2. **Galería**: ahora es una sección de **100vh completo** — eyebrow + título + descripción + **link "Síguenos en Instagram →"** (con `ArrowRightIcon`) arriba y las filas abajo, centradas en vertical (`flex min-h-screen flex-col justify-center`). Las fotos se hicieron **más pequeñas**: filas `h-[150px]/[165px]/[155px]` (md: 220/250/230) y tarjetas `w-[100px]–[150px]` (md: 190–290). El `min-w` de las filas subió a `calc(100%_+_400px)` para mantener ≥200px de recorrido por lado con las tarjetas nuevas. `sizes` actualizado: 150px móvil / 290px md+.
3. **Fila 2 con más fotos**: +4 fotos nuevas (10 en total), IDs Unsplash **verificados HTTP 200**: mirador entre volcanes (photo-1469474968028…), café de altura (photo-1447933601403…), canotaje en Suchitlán (photo-1476514525535…), bosque nuboso (photo-1441974231531…). Verificados también y libres para reuso: photo-1506905925346, photo-1464822759023, photo-1518495973542.
4. **TeamSection**: el título "Nuestro equipo" pasó de eyebrow a **H2 grande** (`text-2xl sm:text-4xl`); la sección sigue en `min-h-screen` (título + frase + foto + controles comparten el 100vh).
5. **Secciones nuevas estilo framer.university** (eyebrow + H2 + copy + link con flecha, fondo blanco):
   - `components/GuidesSection.tsx` + `lib/guides.ts` — "Guías de viaje" con 3 tarjetas (imagen `aspect-[16/10]`, categoría, título, extracto). ⚠️ Contenido ilustrativo; las tarjetas y el link apuntan a `/tours` hasta que existan páginas reales.
   - `components/FaqSection.tsx` — "Preguntas frecuentes" con 6 acordeones nativos (`<details>`/`<summary>`, sin JS, chevron rota con `group-open`). ⚠️ Respuestas de ejemplo (reserva/pago por WhatsApp), reemplazar por datos reales.
   - Orden de la home: Hero → Populares → Equipo → Otras opciones → Galería → **Guías** → **FAQ** → CTA → Footer.
6. Build de producción y lint verificados (100 % limpio).

### 2026-10-24 (16) — galería animada en móvil y equipo a pantalla completa

1. `lib/gallery.ts` + `components/GallerySection.tsx`: en móvil la galería dejó de ser un grid 2 columnas estático y ahora usa las mismas **filas flex con el movimiento vinculado al scroll** (se eliminó el corte `<768px` del efecto; solo `prefers-reduced-motion` queda estático). La config ahora lleva clases móvil + md: alturas de fila `h-[200px]/[250px]/[210px]` y anchos de tarjeta `w-[130px]–[210px]` (desktop intacto: 300–400px / 260–420px). Se eliminó el campo `wide` (era el `col-span-2` del grid móvil) y las clases `aspect` de la tarjeta (la fila fija la altura y cada tarjeta su ancho); `aspect` sigue definiendo las dimensiones del lightbox. `sizes` del `<Image>` actualizado: 210px móvil / 420px md+.
2. `components/TeamSection.tsx`: la franja "Nuestro equipo" ahora ocupa `min-h-screen` (100vh) en todos los tamaños. Con el zoom global 0.8 los `vh` se dividen por el zoom efectivo, así que renderiza exactamente una pantalla completa.
3. Build de producción y lint verificados (100 % limpio).

### 2026-10-23 (15) — "Otras opciones" debajo del equipo

1. `ToursSections.tsx` se dividió en dos componentes: **`PopularToursSection.tsx`** (buscador superpuesto + sección "Tours más populares" con el estado de filtros) y **`OtherToursSection.tsx`** ("Otras opciones", server component sin estado).
2. Nuevo orden de la home: Hero → Populares → Equipo → **Otras opciones** → Galería → CTA. El usuario pidió que "Otras opciones" quede debajo de "Nuestro equipo".
3. Build y lint verificados.

### 2026-10-23 (14) — "Nuestro equipo" y galería Masonry animada

1. `TestimonialsSection` → **`TeamSection`** (`lib/testimonials.ts` → `lib/team.ts`): misma mecánica de fundidos (slider con autoplay 6 s, flechas, indicadores), ahora con miembros del equipo (⚠️ datos ilustrativos: nombre, cargo y frase personal por miembro; soporta `image?`). Orden de la home: Hero → Tours → **Equipo → Galería** → CTA — el usuario pidió que el equipo NO quede unido al CTA (la galería los separa).
2. Nuevo `lib/gallery.ts` + `components/GallerySection.tsx` — galería editorial Masonry sobre fondo negro:
   - **Movimiento por scroll**: 4 filas flex (md+) que se desplazan en direcciones alternas (pares ←, impares →) con `translate3d` vinculado al progreso de la sección en el viewport (0 al entrar → 1 al salir, reversible). Un solo listener pasivo de scroll agenda un rAF; **sin estado de React durante el scroll**. Recorrido por fila = `min(travel configurado, mitad del desbordamiento medido)` — nunca deja huecos. La clase `md:min-w-[calc(100%_+_300px)]` garantiza ≥150 px de recorrido por lado con cualquier pantalla/zoom. Estático en <768 px y con `prefers-reduced-motion`. Medición en montaje + resize; listeners y rAF limpiados al desmontar.
   - **Hover**: borde azul cielo (`hover:ring-sky`), overlay oscuro + título + icono `ExpandIcon` (también con foco), escala 1.04 en un contenedor **interno** (nunca se pisa con el translate de la fila). El destino se muestra siempre (táctil sin hover).
   - **Lightbox**: diálogo `fixed` con fondo negro, cierre (X + clic en el fondo + Escape), flechas anterior/siguiente (botones + teclado), trampa de foco, `aria-modal`, devolución de foco a la tarjeta que abrió, bloqueo de scroll del body y contador. No provoca saltos de página.
   - Responsive: móvil = grid 2 columnas con alturas variables (una tarjeta panorámica `col-span-2` por fila) y estático; md+ = filas con altura fija por fila (300/380/320/400 px) y anchos variables de tarjeta (260–420 px).
   - Fotos: 24 instancias de 19 URLs Unsplash (las 9 del proyecto + 10 nuevas **verificadas con HTTP 200**), configurables en `lib/gallery.ts` (título, destino, alt, aspect, ancho, object-position). Reemplazar por fotografía real.
3. `app/globals.css`: outline de foco azul cielo dentro de `bg-black` (galería y footer).
4. Build de producción y lint verificados (lint 100 % limpio: el usuario añadió el `eslint-disable` de `react-hooks/set-state-in-effect` en `TourCard.tsx`, mismo patrón que `Hero.tsx`).

### 2026-10-23 (12) — sección de testimonios con fundidos

1. Nuevo `components/TestimonialsSection.tsx`: franja de ancho completo con testimonios en **fundido cruzado, no carrusel** — los slides se apilan en la misma celda de un grid (`col-start-1 row-start-1`), así el más largo define la altura (sin saltos) y el cambio es solo de opacidad (500 ms, misma posición). Autoplay de 6 s (se reinicia con la navegación manual y se pausa con hover/foco dentro de la sección); con `prefers-reduced-motion` no hay autoplay (el CSS global ya hace el cambio instantáneo). Flechas circulares en los extremos en `lg+` y junto a los indicadores en móvil/tablet (no se pisan con el texto). A11y: `aria-live="polite"`, slides inactivos con `inert` + `aria-hidden`, indicadores con `aria-current` y `aria-label`.
2. Datos en `lib/testimonials.ts` — ⚠️ contenido ilustrativo temporal (marcado en el archivo), reemplazar por testimonios reales antes de producción.
3. Montada en la home entre `ToursSections` y `CtaSection`. Iconos `ChevronLeftIcon`/`ChevronRightIcon` agregados a `icons.tsx`.
4. Build verificado. Lint: sin errores nuevos (sigue el pre-existente de `TourCard`).

### 2026-10-23 (13) — paleta azul oficial en todo el sitio (solo light mode)

1. `app/globals.css`: `@theme` remapeado a la paleta oficial (ver sección "Paleta azul oficial"): tokens `sky`, `sky-light`, `sky-deep`, `sky-pale` nuevos; `brand`/`primary` → azul profundo, `surface` → blanco, `ink` → negro, `ink-soft` → gris #444, `charcoal` → negro; eliminados `navy`, `azure` y `primary-dark`. Regla nueva: outline de foco blanco dentro de `bg-sky-deep`/`bg-brand`.
2. Ajustes por componente: `TestimonialsSection` pasó de `bg-azure` a `bg-sky-deep` (comillas y anillos en `sky-light`, cargo `white/90`); `Header` hovers y activos del menú en `sky-pale`; `TourCard` placeholder de imagen en `sky-pale` y precio en `sky-deep`; `TourSearch` botón en `sky-deep` con hover `sky`; `ScrollToTop` hover `sky`; botón del estado vacío hover `sky`; `Footer` fondo `bg-black` con títulos, iconos y redes en `sky`.
3. Hero, overlays, CTA y cabecera de `/tours` heredan el cambio vía tokens (oscuros → negro, CTA → azul profundo). Sin dark mode, sin paleta roja, sin cambios de estructura ni funcionalidad. Logo y fotos intactos.
4. Build de producción verificado. Lint: solo el error pre-existente de `TourCard`.

### 2026-10-23 (11) — paddings uniformes, sidebar móvil glassmorphism y carrito

1. **Paddings uniformes y más chicos**: `ToursSections` popular `py-40` → `pt-36 pb-12 sm:pt-24 sm:pb-16` (el `pt` de móvil despeja el buscador superpuesto), "otras opciones" `pb-20` → `py-12 sm:py-16`, `CtaSection` `py-16 sm:py-20` → `py-12 sm:py-16`, encabezado de `/tours` `py-14 sm:py-20` → `py-12 sm:py-16` (el catálogo ya tenía `py-12 sm:py-16`). `TourSearch` ligeramente más compacto en móvil (`p-3`, `gap-2.5`, campos `py-2`, botón `py-2.5`; sm+ intacto).
2. `components/Header.tsx`: el menú móvil dejó de ser un desplegable instantáneo y ahora es un **sidebar glassmorphism** (`bg-white/70` + `backdrop-blur-2xl` + `backdrop-saturate-150`) que se desliza desde la derecha (300ms) con velo `bg-charcoal/40 backdrop-blur-sm` que se funde. ⚠️ El sidebar vive **FUERA del `<header>`** (hermano, en un fragmento): el `backdrop-filter` del header crea un containing block y los `fixed` de adentro no cubrirían la pantalla. Siempre montado con `inert={!menuOpen}` (React 19) para animar entrada/salida; scroll del body bloqueado mientras está abierto. Nota: el velo está en z-40 y el header en z-50, así el header queda brillante sobre el fondo oscurecido.
3. `components/icons.tsx` + `Header`: icono de **carrito de compras** (`CartIcon`) junto al botón de búsqueda — **temporal, sin funcionalidad** ("solo por ahorita").
4. Build de producción verificado sin errores.

### 2026-10-23 (10) — móvil más compacto: tipografías, footer y flecha arriba

1. **Tipografía móvil un escalón más chica** en todo el sitio: `Hero` (h1 `text-3xl`, párrafo `text-sm`, beneficios `text-xs`, frase manuscrita `text-2xl`), `ToursSections` (h2 `text-2xl`, párrafos `text-xs`, botones `text-xs`), `TourSearch` (campos `text-xs`), `TourCard` (nombre `text-sm`, precio `text-base`), `CtaSection` (h2 `text-xl`, texto `text-xs`), `app/tours/page.tsx` (h1 `text-2xl`) y menú móvil del `Header` (`text-sm`). Desktop (`sm:`/`lg:`) intacto.
2. `components/Footer.tsx`: reestructurado — logo **sin panel blanco** (`h-14 sm:h-20 lg:h-24` con `drop-shadow`; el logo es mayormente claro así que contrasta sobre el fondo oscuro), destinos **junto al logo en móvil** en grid 2×2 (`grid-cols-[auto_1fr]`), se quitó el h3 "Cruz Tours", paddings y textos más chicos (`py-8`, `text-xs`). En `lg` vuelve a 3 columnas (marca / destinos / contacto) con grid placement explícito.
3. Nuevo `components/ScrollToTop.tsx`: flecha fija bottom-right que aparece tras 480px de scroll y sube con `window.scrollTo({ behavior: "smooth" })` (respeta `prefers-reduced-motion`). Montado en `app/layout.tsx` para que esté en todas las páginas. Icono `ArrowUpIcon` agregado en `components/icons.tsx`.
4. ⚠️ `npm run lint` reporta 2 errores **pre-existentes** (`react-hooks/set-state-in-effect` en `Hero.tsx:70` y `TourCard.tsx:25` — no son de esta sesión). Build de producción verificado sin errores.

### 2026-10-23 — buscador con glassmorphism y más subido

1. `components/TourSearch.tsx`: buscador más superpuesto al hero (`-mt-28 md:-mt-36`) y con estilo glassmorphism oscuro (`bg-charcoal/55 móvil / 40 desktop` + `backdrop-blur-2xl`, bordes blancos, campos `bg-white/10` con texto blanco, `[color-scheme:dark]` para el input de fecha, botón blanco que pasa a azul de marca en hover). Iconos de etiquetas en `brand-blue`.
2. `components/Hero.tsx`: padding inferior aumentado (`pb-44 sm:pb-48 lg:pb-52`) para reservar espacio del buscador más alto.
3. Nota: el usuario ajustó el h1 del hero ("El Salvador" en su propia línea con `<br />`, sin el azul de marca) — no revertir ese cambio.
4. Build de producción verificado sin errores.

### 2026-10-23 (2) — buscador más blanco y footer real

1. `components/TourSearch.tsx`: el cristal cambió a **blanco translúcido** (`bg-white/45`, campos `bg-white/75`, texto oscuro, botón `bg-charcoal` con hover azul). Se quitó `[color-scheme:dark]`.
2. `components/Footer.tsx`: reescrito con información real del negocio — logo grande (`/logocruztours.png`, `h-32 sm:h-40` sobre panel blanco), "Cruz Tours" + descripción, horario (Lun–Sáb 8–6), atención (tours privados y grupales), destinos (El Salvador, Nicaragua, Honduras, Guatemala), contacto real (dirección con enlace a Google Maps, WhatsApp +503 6050 3161 → `wa.me/50360503161`, correo cruzcontroltours@gmail.com) y CTA "¿Listo para viajar?" con botón de WhatsApp.
3. Se eliminaron los enlaces rápidos del footer (la nueva estructura es Marca/Destinos/Contacto).
4. Build de producción verificado sin errores.

### 2026-10-23 (3) — inputs con cristal y buscador más arriba

1. `components/TourSearch.tsx`: los inputs ahora también son translúcidos (`bg-white/55`, borde `white/80`, al enfocar `bg-white/85`); el buscador sube a `-mt-32 md:-mt-40`.
2. `components/Hero.tsx`: padding inferior aumentado a `pb-48 sm:pb-52 lg:pb-56` para el buscador más alto.
3. Build de producción verificado sin errores.

### 2026-10-23 (4) — inputs del mismo tono que el panel

1. `components/TourSearch.tsx`: los inputs pasaron a `bg-transparent` (solo borde `white/90`) porque con fondo propio se veían más claros que el panel; el usuario pidió que todo se viera igual. Al enfocar: borde azul de marca + `bg-white/15` sutil.
2. Build de producción verificado sin errores.

### 2026-10-23 (5) — inputs un poco más blancos

1. `components/TourSearch.tsx`: los inputs pasaron de transparentes a un velo blanco sutil (`bg-white/20`, al enfocar `bg-white/30`) — punto medio entre uniformidad total y un poco más de definición.
2. El usuario también quitó el color azul de los iconos de las etiquetas y el borde del panel del form — no revertir.
3. Build de producción verificado sin errores.

### 2026-10-23 (6) — borde de los inputs

1. `components/TourSearch.tsx`: el borde de los inputs pasó de `border-white/90` (casi invisible sobre el cristal blanco) a `border-charcoal/15` y luego a `border-charcoal/25` (más marcado, lo pidió el usuario); al enfocar sigue con `border-brand-blue`.
2. Build de producción verificado sin errores.

### 2026-10-23 (7) — CTA "¿Listo para viajar?" fuera del footer

1. Nuevo `components/CtaSection.tsx`: franja azul de marca (`bg-brand-blue`) con el título, el texto y el botón de WhatsApp, ubicada **arriba del footer** en ambas páginas (`app/page.tsx` y `app/tours/page.tsx`).
2. `components/Footer.tsx`: se eliminó el bloque CTA de adentro.
3. Nota: el usuario ajustó por su cuenta los inputs (`border-charcoal/40 bg-white/40`) y los paddings de las secciones de tours (`py-40` en populares, `pb-20` sin fondo en otras opciones) — no revertir.
4. Build de producción verificado sin errores.

### 2026-10-23 (8) — video de fondo en el CTA

1. `components/CtaSection.tsx`: ahora tiene `/videos/1.mp4` de fondo (el más liviano, 2.7 MB) en bucle muted + `playsInline`, con overlay degradado `from-brand-blue/90 via-brand-blue/65 to-charcoal/70` para legibilidad. Con `prefers-reduced-motion` el video se oculta (`motion-reduce:hidden`) y queda la franja azul lisa. Franja un poco más alta (`py-16 sm:py-20`).
2. Build de producción verificado sin errores.

### 2026-10-23 (9) — color de marca: de azul a negro

1. `app/globals.css`: `--color-brand-blue: #3890c8` renombrado a `--color-brand: #000000` (el usuario pidió "negro, del banner").
2. Usos actualizados: `TourSearch` (focus del input y hover del botón), `CtaSection` (fondo negro + overlay `from-brand/90 via-brand/60 to-charcoal/70`, texto del botón), e iconos del footer (pasaron a `text-white/80` porque en negro no se verían sobre el fondo oscuro).
3. Build de producción verificado sin errores.

### 2026-10-22 — tamaño del sitio, cards iguales y hero con videos

1. `app/globals.css`: definidos `--color-charcoal` (faltante), `--color-brand-blue`, y `zoom: 0.8` en `html` ≥768px.
2. `components/Hero.tsx`: reescrito — crossfade cinematográfico con `/videos/1..3.mp4`, imagen de respaldo, fade-in del primer video, accesibilidad y manejo de errores. "El Salvador" ahora en azul de marca.
3. `components/TourCard.tsx`, `components/ToursSections.tsx`, `app/tours/page.tsx`: todas las cards con el mismo tamaño (altura fija del nombre, truncate en ubicación, columnas unificadas).
4. `HANDOFF.md`: creado este archivo.
5. Build de producción verificado sin errores de TypeScript.

### 2026-12-05 — AI Travel Planner ("Crear mi viaje", frontend)

1. `components/Hero.tsx`: "Crear mi viaje" abre el planificador IA (`openAiPlanner(prompt)`, Enter también envía); el cotizador sigue intacto.
2. Nuevo `lib/store/aiPlannerSlice.ts` (registrado en `store.ts`): chat, itinerario, cupo, auth de viajeros; persiste conversación/itinerario en localStorage (`cct_ai_planner`), token en `cct_auth_token`.
3. Nuevos `components/AiPlannerModal.tsx` (montado en `app/layout.tsx`), `AiPlannerChat.tsx`, `AiItineraryView.tsx`, `AiAuthGate.tsx` + `lib/api/ai-planner.ts` (fetch con `credentials: include` + Bearer).
4. `lib/store/quoteSlice.ts`: `openQuote` acepta `{ service, prefill }` (string sigue valiendo); `QuoteToursForm` precarga zona/destino/fecha/personas/días + aviso "Datos traídos de tu itinerario con IA". "Solicitar cotización" cierra el planner y abre el sheet con prefill (no auto-envía).
5. `lib/api/client.ts`: `ApiError` ahora trae `code` (p. ej. `FREE_LIMIT_REACHED`).
6. El usuario corre build/lint/tsc (no se corrieron).

### 2026-12-05 (2) — planner: logo con fondo + scroll bloqueado

1. Logo CCT (`/logocruztours.png`) con `bg-neutral-900` siempre en los 4 componentes del planner (avatar, cabecera, auth, vacío, botón generar).
2. Scroll con modal abierto: `data-lenis-prevent` en el panel + pausa de Lenis por eventos (`cct:lenis-stop`/`cct:lenis-start` con contador en `SmoothScroll.tsx`). El `overflow:hidden` solo no frena a Lenis porque mueve el scroll por vía programática.

### 2026-12-05 (3) — planner: límites X de 2 + consentimiento + legal

1. `lib/api/ai-planner.ts`: `sendPlannerChat` envía `consent` según `cookie-consent` del banner (`hasCookieConsent()`).
2. `AiPlannerChat.tsx`: línea de aviso bajo el input ("Al usar este chat aceptas que guardemos y revisemos la conversación. Ver política." → /privacidad).
3. `AiAuthGate.tsx`: título con límite dinámico del servidor (adiós "4" fijo); el badge ya era dinámico ("X de 2" llega solo).
4. Legal: sección "Creador de viajes con IA" en `/privacidad` y `/terminos` + "Uso prohibido del chat" en términos; fechas a diciembre 2026.

### 2026-12-05 (4) — blindaje planner: turnstile + tope 300

1. `lib/turnstile.ts` (nuevo): widget invisible de Cloudflare, `getTurnstileToken()` (null sin `NEXT_PUBLIC_TURNSTILE_SITE_KEY` o si falla, timeout 15s).
2. `generateItinerary` acepta token + historial -20; el thunk lo obtiene antes de llamar. `.env.example`: `NEXT_PUBLIC_TURNSTILE_SITE_KEY`.
3. Chat: `maxLength={300}`; prompt del hero y reenvíos truncados a 300 (sesiones viejas con mensajes largos no rompen).
4. Verificado: sin `dangerouslySetInnerHTML` en el planner (React escapa todo por defecto).

### 2026-12-05 (5) — Turnstile visible en el chat (fix "already executing")

1. Nuevo `components/TurnstileWidget.tsx`: contenedor visible junto al botón "Generar mi itinerario", render único con guard StrictMode (flag cancelled + remove en cleanup), reset antes de cada execute, ejecuciones concurrentes comparten la in-flight, timeout 15s esperando el token.
2. `lib/turnstile.ts`: ahora solo loader + registro (`registerTurnstileExecutor`); `getTurnstileToken` delega al widget montado. El slice no cambió (token obligatorio si hay site key, si no "Verificación fallida…" sin llamar al backend).

### 2026-12-05 (6) — fuera cuentas: puerta de contacto + Turnstile por acción

1. Borrado `AiAuthGate.tsx` → nuevo `AiContactGate.tsx` (nombre/correo/teléfono/mensaje + widget, éxito inline). Slice: fuera login/register/user/logout; vista `auth`→`contact`; 429 en chat desvía a contacto.
2. API: fuera Bearer y fns de auth; nuevo `submitPlannerContact` + `lib/api/turnstile.ts` (oráculo).
3. Bloqueo total al agotar: chat e refine muestran tarjeta "Dejar mis datos" en vez del input (backend 429 de respaldo).
4. Turnstile por acción (decisión: NO al entrar, sí donde hay costo/datos): generate (widget junto al botón, como estaba), contacto planner (widget en el form), /contacto (widget + token en createCustomer), cotizador (widget en el sheet + verify antes de calcular). Sin keys configuradas todo fluye como antes.

### 2026-12-05 (7) — equipo real en TeamTimelineSection

1. `components/TeamTimelineSection.tsx`: reemplazados los 6 miembros temporales por Tony ("El Gallo"), Mónica, Sofía, Dj, G y Gerson (cargo, etiquetas y 4 tareas c/u). Nuevo campo opcional `nickname` (se muestra junto al nombre); `years`/`photo` en null (iniciales + "trayectoria por confirmar") hasta tener fotos y años.

### 2026-12-15 — el cotizador guarda cada cotización en el backend

1. Nuevo `lib/api/quotes.ts` (`Quote` + `createQuote()` contra `POST /quotes`).
2. `QuoteToursForm` y `QuoteTransportForm`: nuevos campos nombre y teléfono (requeridos, sobre el botón); al pulsar "Cotizar" guardan (botón "Guardando…") y si falla muestran el error sin resultado. El token de Turnstile ahora viaja en el POST (el backend lo verifica, como `/customers`): ya no usan el oráculo `lib/api/turnstile.ts` (archivo huérfano, el backend lo conserva).
3. Lo que se guarda: `detail` (resumen legible), `estimate` (total mostrado) y `payload` (detalle completo para el drawer del panel).
4. No se corrió build ni lint (indicación del usuario). Verificación solo por lectura.
