# CLAUDE.md — moquegua.info

Contexto de arquitectura y estado del proyecto para quien (persona o sesión de Claude Code) continúe el desarrollo.

## Qué es esto

Plataforma Regional Integral para Moquegua, Perú — directorio de oficios/comercios/turismo + hub cultural (historia, clima, noticias) + gamificación + pagos, por fases. PRD completo en [`docs/PRD.md`](./docs/PRD.md) (y el PDF original en `docs/PRD.pdf`).

Dueño/arquitecto del proyecto: André (Moqueguasoft S.A.C.). Decisiones ya tomadas con él (no volver a preguntar salvo que algo cambie):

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
3. **Migraciones de TypeORM formales**: hoy el dev local usa `DB_SYNCHRONIZE=true` (ver `.env.example`); antes de producción, generar migraciones reales y poner `synchronize: false` siempre.
4. **Mover el caché de clima a Redis** (ya está el contenedor levantado en `docker-compose.yml`, solo falta cablear `ioredis`/`cache-manager`).
5. **Autenticación de proveedores**: hoy el registro (`POST /proveedores`) no requiere login; falta decidir si el proveedor se registra con cuenta desde el inicio o se vincula después (afecta `PATCH /proveedores/:id`, que sí exige ser el dueño).
6. **Subida de imágenes** (galería de fichas) — el PRD pide S3/Cloudflare R2 + CDN; no implementado aún, los campos (`galeriaUrls`) ya existen como array de URLs.
7. ~~Ajustar el nombre de la red externa de Traefik~~ — **hecho**: es `traefik-network` (confirmado vía `vps_docker_get` sobre el proyecto `traefik-n0do` real en el VPS), ya reflejado en `docker-compose.yml`/`docker-compose.prod.yml`. Certresolver real: `letsencrypt` (coincide con lo que ya se había usado).
8. Fases 2-4 del roadmap (pagos Culqi/Niubiz, gamificación, asistente IA, bilingüe) — no iniciadas; los tipos de dominio relevantes (`PlanProveedor`, `MetodoPago`, etc.) ya están en `packages/shared` para no tener que rediseñar contratos después.
9. **Despliegue**: resuelto vía CI/CD en `.github/workflows/deploy.yml` (build + push a GHCR + deploy con `hostinger/deploy-on-vps@v2` sobre el Docker Manager del VPS, id `1342362`). El Docker Manager de Hostinger **no soporta `build:`** en el compose, por eso existe `docker-compose.prod.yml` (imágenes `ghcr.io/andretys/moqugua-info-{api,web}:latest`) separado de `docker-compose.yml` (dev local). Falta que André agregue los secrets del repo (`HOSTINGER_API_KEY`, `APP_JWT_SECRET`, `APP_DB_PASSWORD`, `APP_OPENWEATHERMAP_KEY` — ver README) para que el workflow corra de punta a punta; hasta entonces el push a `main` deja el job en rojo en "Actions".

## Comandos útiles

```bash
npm install                        # instala todo el monorepo
docker compose up -d db redis      # levanta PostgreSQL+PostGIS y Redis
npm run dev:api                    # API en :3000
npm run dev:web                    # Web (Next dev)
npm run build --workspace=apps/api && npm run db:seed   # siembra hub cultural
```
