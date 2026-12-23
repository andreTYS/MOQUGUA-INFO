# moquegua.info

Plataforma Regional Integral de Moquegua, Perú: directorio de oficios/comercios/turismo, hub cultural (historia, clima, noticias) y, en fases posteriores, pagos y gamificación.

Ver [docs/PRD.md](./docs/PRD.md) para el documento de producto completo y [CLAUDE.md](./CLAUDE.md) para el contexto de arquitectura y estado del desarrollo.

## Stack

- **Web**: Next.js 16 (App Router, TypeScript, Tailwind) — `apps/web`
- **API**: NestJS 12 (TypeScript, ESM) — `apps/api`
- **Base de datos**: PostgreSQL 16 + PostGIS — `infra/postgres`
- **Tipos compartidos**: `packages/shared`
- **Infraestructura**: Docker Compose + Traefik (mismo VPS Hostinger que el resto de proyectos de Moqueguasoft)

## Desarrollo local

```bash
# 1. Instalar dependencias (monorepo npm workspaces)
npm install

# 2. Levantar PostgreSQL+PostGIS y Redis
docker compose up -d db redis

# 3. Configurar variables de entorno
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local

# 4. Correr API y Web (en dos terminales, o con un gestor de procesos)
npm run dev:api
npm run dev:web

# 5. (Opcional) Sembrar contenido del Hub Cultural
npm run build --workspace=apps/api && npm run db:seed
```

La taxonomía territorial (provincias/distritos) y de categorías se siembra automáticamente al arrancar la API por primera vez (`OnModuleInit` en `TerritorialService` y `CategoriasService`).

- API: http://localhost:3000/api
- Documentación Swagger: http://localhost:3000/api/docs
- Web: http://localhost:3001 (o el puerto que indique `next dev`)

## Despliegue

El despliegue real al VPS Hostinger (id `1342362`, `76.13.234.161`) es **automático vía GitHub Actions** (`.github/workflows/deploy.yml`): cada push a `main` compila las imágenes de `api` y `web`, las sube a GHCR (`ghcr.io/andretys/moqugua-info-api`/`-web`) usando el `GITHUB_TOKEN` propio de Actions (sin credenciales manuales), y despliega `docker-compose.prod.yml` en el VPS a través del Docker Manager de Hostinger (`hostinger/deploy-on-vps@v2`), que ya corre Traefik (`traefik-n0do`, red externa `traefik-network`, certresolver `letsencrypt`) para el resto de tus sitios.

**Setup único pendiente (una sola vez, en GitHub):** en `Settings → Secrets and variables → Actions` del repo, agrega estos secrets:

| Secret | Qué va ahí |
|---|---|
| `HOSTINGER_API_KEY` | API key personal de Hostinger (hPanel → cuenta → API) |
| `APP_JWT_SECRET` | Cadena larga y aleatoria para firmar los JWT |
| `APP_DB_PASSWORD` | Password para el usuario de Postgres en el VPS |
| `APP_OPENWEATHERMAP_KEY` | API key de OpenWeatherMap (opcional, para el clima del Hub Cultural) |

Con eso puesto, el próximo push a `main` (o "Run workflow" manual en la pestaña Actions) ya despliega de verdad. No hace falta pasarme ninguna credencial a mí: todo queda en los secrets del propio repo.

`docker-compose.yml` (con `build:`) sigue siendo para desarrollo local; `docker-compose.prod.yml` (con `image:` pre-construida) es el que se despliega en el VPS, porque el Docker Manager de Hostinger no soporta `build:`.

## Estado del desarrollo (Fase 1 del roadmap del PRD)

- [x] Monorepo (web/api/shared/infra)
- [x] Esquema de datos + taxonomía territorial y de categorías
- [x] API: territorial, categorías, proveedores (CRUD + búsqueda geolocalizada), auth, consentimientos, hub cultural
- [x] Web: portal dual, directorio, ficha de proveedor, landing territorial, registro de proveedor
- [x] Docker/Traefik para despliegue
- [ ] Pendiente de verificar/completar: ver "Próximos pasos" en CLAUDE.md
