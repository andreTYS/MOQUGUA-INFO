# CLAUDE.md — moquegua.info

Contexto de arquitectura y estado del proyecto para quien (persona o sesión de Claude Code) continúe el desarrollo.

## Qué es esto

Plataforma Regional Integral para Moquegua, Perú — directorio de oficios/comercios/turismo + hub cultural (historia, clima, noticias) + gamificación + pagos, por fases. PRD completo en [`docs/PRD.md`](./docs/PRD.md) (y el PDF original en `docs/PRD.pdf`).

El titular y responsable legal es **Moquegua Info**; Moqueguasoft solo desarrolla la app (así se muestra en el sitio). Arquitecto: André. Decisiones ya tomadas con él (no volver a preguntar salvo que algo cambie):

- **Stack**: el recomendado por el PRD (Next.js + NestJS + PostgreSQL/PostGIS), NO su stack habitual PHP/MySQL.
- **Alcance actual**: Fase 1 completa del roadmap del PRD (sección 8, meses 1-3) — directorio + taxonomía territorial + Hub Cultural inicial + CRM base + panel admin esencial. Fases 2-4 (pagos, gamificación, IA) son trabajo futuro, con los tipos ya modelados en `packages/shared` para no romper contratos luego.
- **Despliegue**: su VPS Hostinger existente, con Docker + Traefik (mismo stack que sus otros proyectos de Moqueguasoft).

## Estructura del monorepo

```
apps/
  web/      Next.js 16 (App Router, TS, Tailwind) — frontend público
  api/      NestJS 12 (TS, ESM-only) — API REST
packages/
  shared/   Tipos y taxonomías compartidas entre web y api (fuente de verdad única)
infra/
  postgres/ init.sql (habilita extensión PostGIS)
docs/
  PRD.md, PRD.pdf
docker-compose.yml  (dev local y como base para el despliegue en el VPS)
```

- Es un monorepo con **npm workspaces** (no turborepo/pnpm). `npm install` en la raíz enlaza `@moqugua/shared` en `apps/web` y `apps/api`.
- `apps/api` es **ESM puro** (Nest 12 generado con `type: module`): todos los imports relativos terminan en `.js`, no hay `__dirname`, los tests corren con Vitest (no Jest). Ver `apps/api/AGENTS.md` para el detalle de convenciones de esta versión de Nest.
- `apps/web` usa Next.js 16: `params` y `searchParams` en Server Components son `Promise` (hay que `await`-earlos). Desactivé a propósito `cacheComponents`/`partialPrefetching` (experimentales) en `next.config.ts` para mantener el build simple en el MVP; si se reactivan, revisar las páginas dinámicas (`cookies()`, `searchParams`).

## Qué ya existe (Fase 1)

**API** (`apps/api/src`):
- `territorial/` — provincias/distritos, se auto-siembran al arrancar desde `packages/shared` (taxonomía del PRD secc. 2).
- `categorias/` — categorías/subcategorías de proveedores, auto-sembradas (PRD secc. 4.2).
- `proveedores/` — CRUD, registro gratuito, búsqueda geolocalizada con PostGIS (`ST_DWithin`/`ST_Distance`), tracking de clics WhatsApp y visitas, flujo de moderación (pendiente/aprobado/rechazado).
- `usuarios/` + `auth/` — JWT + guard de roles (`RolesGuard`/`@Roles()`) para proteger rutas de admin.
- `consentimientos/` — registro de consentimientos y solicitudes ARCO (Ley N° 29733).
- `hub-cultural/` — artículos (historia/geografía/noticias/eventos), directorio de emergencias, clima (proxy a OpenWeatherMap con caché en memoria de 45 min — **migrar a Redis cuando se agregue**, ver `docker-compose.yml` que ya levanta un contenedor `redis` sin usar todavía).
- `src/seed.ts` (`npm run db:seed`) — contenido inicial del Hub Cultural y directorio de emergencias.
  - ⚠️ **Los números de emergencia en el seed son placeholders de ejemplo, no verificados.** Reemplazar con los números reales antes de publicar — esto no es un detalle menor, es información que la gente puede usar en una emergencia real.
- Swagger en `/api/docs`.

**Web** (`apps/web/app`):
- `/` — portal dual (selector Modo Local/Turista con cookie), buscador.
- `/directorio` — listado con filtros vía query params.
- `/proveedores/[id]` — ficha con botón WhatsApp trackeado.
- `/[provinciaSlug]/[distritoSlug]` — landing territorial dinámica con metadata SEO.
- `/articulos/[slug]` — artículo del hub cultural.
- `/registro-proveedor` — formulario de alta gratuita.

## Qué falta / próximos pasos sugeridos

1. **Confirmar el conteo de distritos** (20 según el resumen del PRD vs. 21 en la tabla — ver nota en `packages/shared/src/territorial.ts`) contra fuente oficial (INEI/RENAMU).
2. **Reemplazar los teléfonos de emergencia placeholder** en `src/seed.ts` por los reales.
3. **Migraciones de TypeORM**: la inicial ya existe en `apps/api/src/migrations` y se aplica al arrancar cuando `DB_SYNCHRONIZE` no es `true`. Toda entidad nueva o cambiada necesita su migración (ver README).
4. **Mover el caché de clima a Redis** (ya está el contenedor levantado en `docker-compose.yml`, solo falta cablear `ioredis`/`cache-manager`).
5. **Cuentas de negocios** (hecho): cuenta opcional al registrar, o acceso creado por el equipo en `/admin/negocios` ("Dar acceso al dueño"). El dueño entra a `/mi-negocio` y edita descripción, horario, dirección, pagos y contacto; nombre, categoría, estado y sello solo los cambia el equipo. Falta: recuperar clave por correo y editar ubicación en el mapa. Un cambio de clave o de rol cierra las sesiones abiertas (`jwt.strategy.ts`).
6. **Fotos** (hecho en local): máx. 3 por ficha, recodificadas con `sharp` a WebP sin metadatos, en el volumen `fotos` y servidas por `/api/fotos/:nombre`; entran en la copia diaria. El PRD pide S3/R2 + CDN para más adelante.
7. **Definir en `.env` del VPS los nombres reales de Traefik** (`TRAEFIK_NETWORK`, `TRAEFIK_ENTRYPOINT`, `TRAEFIK_CERTRESOLVER`).
9. **Panel admin** en `/admin` (moderación, artículos, emergencias). Usuarios del equipo en `/admin/usuarios` (solo super_admin) y cambio de clave propia en `/admin/seguridad`.
8. Fase 4 (asistente IA, bilingüe) no iniciada. De las fases 2-3 falta lo que necesita cuentas externas (Culqi/Niubiz, SUNAT, comprobantes, envíos automáticos).
10. **Despliegue**: el que está en uso es manual en el VPS (`git pull && docker compose up -d --build`, sitio de prueba `info.moqueguasoft.com`). `.github/workflows/deploy.yml` + `docker-compose.prod.yml` (GHCR + Docker Manager de Hostinger) quedaron en modo **solo manual** (`workflow_dispatch`): antes de usarlos hay que ponerlos al día (nombres de servicios, rutas `/api`, `API_URL_INTERNAL`, copias de seguridad) porque chocan con el despliegue manual.
11. **Copias de seguridad**: servicio `moqugua-backup` (diaria, en `./backups`, 14 días); restaurar con `infra/backup/restaurar.sh`. Falta guardar una copia fuera del VPS.

**Pedidos de servicio:** `/solicitar` (público, sin cuenta) y `/admin/solicitudes` (el equipo reenvía por WhatsApp a hasta 3 negocios). Versión simple de "cotización rápida" del PRD; no hay envío automático. Alta rápida en `/ofrecer` (nombre, servicio, distrito, WhatsApp y clave; se ingresa con el número). Los proveedores no rechazados ven en `/mi-negocio` los pedidos de su servicio y provincia (30 días) y envían precio y mensaje (máx. 10 propuestas). El cliente, sin cuenta, los ve en su enlace privado `/pedido/[token]` (se recuerda en el teléfono) y elige; solo entonces se intercambian los WhatsApp. Con avisos del navegador (Web Push, `apps/api/src/avisos/`, claves VAPID creadas solas en la tabla `ajustes`, migración `Avisos`): pedido nuevo, precio nuevo y elegido; sin envíos por WhatsApp ni correo. Los pedidos con `publico=false` no se muestran. Migración `PedidosProveedores`.

**Añadido a pedido de André (PRD completo por bloques):** reseñas con moderación (`/admin/resenas`, migración `Resenas`), `/mapa` (Leaflet + OpenStreetMap), `/agenda`, `/trivia` (preguntas fijas, sin ranking) y PWA con modo sin conexión parcial (`public/sw.js`). Pendiente del PRD: asistente IA, bilingüe, cotizaciones, notificaciones.

**Fase 1 completada en código:** clima (`components/Clima.tsx`, solo aparece con `OPENWEATHERMAP_API_KEY`), búsqueda con sinónimos y errores (`packages/shared/src/busqueda.ts`), "Abierto ahora" (horario estructurado, hora de Perú), servicios con precios, reportes de datos y solicitudes ARCO (`apps/api/src/atencion/`, `/mis-datos`, `/admin/datos`), y 2FA TOTP para el equipo (`/admin/seguridad`; si se pierde el celular: `node dist/desactivar-2fa.js <correo>` dentro del contenedor de la API). Migración `Fase1`.

**Detalles del PRD:** CRM exportable en CSV e historial de acciones (`apps/api/src/crm/`, `/admin/clientes`), filtro por calificación, sugerencias al buscar, pines agrupados, web/redes/Waze en la ficha, respuestas del dueño a reseñas y fichas en el sitemap. Migración `Detalles`.

**Negocios reales:** `node dist/importar-osm.js` (dentro del contenedor de la API) los carga desde OpenStreetMap, con atribución ODbL; `borrar` quita los no reclamados. No copiar fichas de Google Maps: sus condiciones lo prohíben.

**Portada:** dos fotos reales de Wikimedia Commons que se turnan (`components/FondoPortada.tsx`, créditos obligatorios en `public/fotos/CREDITOS.md`).

**Observaciones (dic. 2026):** `/condiciones` obligatorias antes del registro (texto preliminar, falta revisión legal); "Cerca de ti" por GPS en la portada; trivia con fotos/video y premios de negocios (`apps/api/src/juegos/`, `/admin/juegos`; la respuesta se valida en el servidor); líneas de combi que el equipo dibuja en `/admin/transporte` y "¿Cómo llego?" en `/transporte` (cálculo en `packages/shared/src/rutas.ts`, sin datos reales todavía). Migración `JuegosTransporte`.

**Créditos de fotos:** no se muestran sobre las imágenes; van en `/creditos` (la licencia exige citar al autor, así que toda foto nueva de terceros se añade ahí). Las rutas de la portada tienen mapa con puntos aproximados (`components/Rutas.tsx`).

**Juegos:** trivia (respuestas con texto o con foto por opción) y memoria con las fotos de `public/juegos` (autores en su `CREDITOS.md`; la memoria no da premios porque se juega solo en el teléfono). En `/admin/transporte` se puede grabar el recorrido con el GPS viajando en la combi.

**Diseño de app:** en celular y tablet no hay pie de página; la barra inferior es Inicio, Directorio, Cómo llego, Jugar y Más (`/mas`).

**Fases 2 y 3 (dic. 2026):** planes Básico/Profesional/Premium y cobro por Yape o transferencia que el equipo confirma a mano (`/admin/cobros`: precios, número Yape, qué incluye cada plan, sello, reporte por WhatsApp); reservas en la ficha; estadísticas del dueño en `/mi-negocio`. Puntos en `/puntos` (cuenta con WhatsApp y clave, ruleta, raspa y gana, cupones, ranking, sellos QR en `/checkin/[codigo]`, puntos por trivia); **todas las reglas de puntos se cambian en `/admin/puntos`** (tabla `ajustes`). Los sorteos y saldos se deciden en el servidor. Migración `PlanesPuntos`. No incluye pasarela de tarjetas, consulta automática a SUNAT, facturación electrónica, envíos automáticos ni verificación del teléfono al registrarse.

**Demo:** `node dist/demo-fases.js` (dentro del contenedor de la API; `borrar` la quita): cuentas de quienes ofrecen servicios, negocios, jugadores, pedidos con precios, cupones y sellos QR. Todo lleva "(ejemplo)"; la clave se puede fijar con `DEMO_CLAVE`.

**Temas:** el visitante elige entre 10 temas, dos oscuros (`components/SelectorTema.tsx`; `app/temas.css` y `lib/temas.ts` se generan con `python3 scripts/temas.py`), guardado en `localStorage`. En componentes usar las variables CSS, no colores fijos.

## Comandos útiles

```bash
npm install                        # instala todo el monorepo
docker compose up -d moqugua-db moqugua-redis      # levanta PostgreSQL+PostGIS y Redis
npm run dev:api                    # API en :3000
npm run dev:web                    # Web (Next dev)
npm run build --workspace=apps/api && npm run db:seed   # siembra hub cultural
```
