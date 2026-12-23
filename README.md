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
docker compose up -d moqugua-db moqugua-redis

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

`docker-compose.yml` corre junto a tu Traefik existente en el VPS. Las variables están en `.env.example`.

```bash
cp .env.example .env   # completar DB_PASSWORD, JWT_SECRET y los nombres de Traefik
docker compose up -d --build
docker compose exec moqugua-api node dist/seed.js
docker compose exec -e ADMIN_CORREO=... -e ADMIN_PASSWORD=... moqugua-api node dist/crear-admin.js
```

Para usar una foto real en la portada, guárdala como `apps/web/public/fotos/portada.jpg` (horizontal, idealmente menor a 400 KB) y vuelve a compilar.

En sitios de prueba, `docker compose exec moqugua-api node dist/seed-demo.js` crea negocios ficticios en todos los distritos (`... seed-demo.js borrar` los elimina).

Las migraciones se aplican solas al arrancar la API. Para generar una nueva tras cambiar entidades (con la base local levantada): `npm run build --workspace=apps/api`, y en `apps/api`, `npx typeorm migration:generate src/migrations/Nombre -d dist/data-source.js --esm`; luego registrarla en `src/config/typeorm.config.ts`.

### Copias de seguridad

El servicio `moqugua-backup` guarda una copia diaria en `./backups` y borra las de más de 14 días.

```bash
docker compose exec moqugua-backup sh /respaldo.sh ahora   # copia inmediata
sh infra/backup/restaurar.sh moqugua-AAAAMMDD-HHMMSS.dump   # restaurar (pide confirmación)
```

Las copias quedan en el mismo servidor: descarga alguna a otro equipo de vez en cuando.

### Despliegue por GitHub Actions (desactivado)

`.github/workflows/deploy.yml` solo se ejecuta a mano desde la pestaña Actions. No usarlo mientras exista el despliegue manual: ambos usan los mismos nombres de rutas en Traefik.

## Estado del desarrollo (Fase 1 del roadmap del PRD)

- [x] Monorepo (web/api/shared/infra)
- [x] Esquema de datos + taxonomía territorial y de categorías
- [x] API: territorial, categorías, proveedores (CRUD + búsqueda geolocalizada), auth, consentimientos, hub cultural
- [x] Web: portal dual, directorio, ficha de proveedor, landing territorial, registro de proveedor
- [x] Docker/Traefik para despliegue
- [ ] Pendiente de verificar/completar: ver "Próximos pasos" en CLAUDE.md
