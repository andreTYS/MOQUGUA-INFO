#!/bin/sh
# Reemplaza la base de datos por una copia. Uso: sh infra/backup/restaurar.sh moqugua-....dump
set -eu
cd "$(dirname "$0")/../.."
[ $# -eq 1 ] && [ -f "backups/$1" ] || { echo "Uso: $0 <archivo dentro de backups/>"; ls backups; exit 1; }

printf 'Se reemplazarán TODOS los datos actuales por los de %s. Escribe SI para seguir: ' "$1"
read -r respuesta
[ "$respuesta" = "SI" ] || { echo "Cancelado."; exit 1; }

# Primero se comprueba que el archivo se pueda leer y se guarda el estado actual.
docker compose exec -T moqugua-backup pg_restore -l "/backups/$1" >/dev/null
docker compose exec -T moqugua-backup sh /respaldo.sh ahora
docker compose stop moqugua-api
docker compose exec -T moqugua-backup sh -c 'dropdb --force "$PGDATABASE" && createdb -T template0 "$PGDATABASE" && pg_restore --exit-on-error -d "$PGDATABASE" "/backups/$1"' sh "$1"
docker compose start moqugua-api
# Las fotos de la misma fecha, si existen.
fotos="backups/fotos-$(echo "$1" | sed 's/^moqugua-//; s/\.dump$//').tar.gz"
if [ -f "$fotos" ]; then docker compose exec -T moqugua-api tar -xzf - -C /data/fotos < "$fotos"; fi
echo "Restaurado desde $1."
