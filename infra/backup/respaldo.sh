#!/bin/sh
# Copias de la base de datos. Sin argumentos: una al arrancar y luego cada 24 h.
# Con "ahora": una sola copia y termina.
umask 077

copiar() {
  marca=$(date +%Y%m%d-%H%M%S)
  archivo="/backups/moqugua-$marca.dump"
  if pg_dump -Fc -f "$archivo.tmp" && mv "$archivo.tmp" "$archivo"; then
    echo "Copia creada: $archivo"
    if tar -czf "/backups/fotos-$marca.tar.gz" -C /fotos .; then
      find /backups -name 'fotos-*.tar.gz' -mtime +14 -delete
    else
      echo "ERROR: no se copiaron las fotos" >&2
    fi
    # Solo se borran copias antiguas cuando la nueva salió bien.
    find /backups -name 'moqugua-*.dump' -mtime +14 -delete
  else
    rm -f "$archivo.tmp"
    echo "ERROR: no se pudo crear la copia" >&2
    return 1
  fi
}

if [ "$1" = "ahora" ]; then
  copiar
  exit $?
fi

trap 'exit 0' TERM INT
while true; do
  if copiar; then espera=86400; else espera=3600; fi
  sleep "$espera" &
  wait $!
done
