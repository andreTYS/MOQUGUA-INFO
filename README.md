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

`docker-compose.yml` en la raíz está pensado para correr junto a tu stack de Traefik existente en el VPS Hostinger (red externa `traefik_default`). Ajusta los hosts (`moquegua.info`, `api.moquegua.info`) y el nombre real de tu red de Traefik según tu configuración actual.

## Estado del desarrollo (Fase 1 del roadmap del PRD)

- [x] Monorepo (web/api/shared/infra)
- [x] Esquema de datos + taxonomía territorial y de categorías
- [x] API: territorial, categorías, proveedores (CRUD + búsqueda geolocalizada), auth, consentimientos, hub cultural
- [x] Web: portal dual, directorio, ficha de proveedor, landing territorial, registro de proveedor
- [x] Docker/Traefik para despliegue
- [ ] Pendiente de verificar/completar: ver "Próximos pasos" en CLAUDE.md
