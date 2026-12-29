import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TAXONOMIA_TERRITORIAL, normalizar } from '@moqugua/shared';
import { AppModule } from './app.module.js';
import { ProveedorEntity } from './proveedores/proveedor.entity.js';
import { clasificar, contacto } from './osm.js';

// Carga negocios reales de la región desde OpenStreetMap (licencia ODbL).
//   node dist/importar-osm.js          agrega los que falten
//   node dist/importar-osm.js borrar   quita los importados que nadie haya reclamado
const MARCA = 'osm';
const CONSULTA = `[out:json][timeout:180];
area["boundary"="administrative"]["admin_level"="4"]["name"~"Moquegua"]->.region;
rel(area.region)["boundary"="administrative"]["admin_level"="8"];
foreach->.d(
  .d out tags;
  .d map_to_area->.a;
  (
    nwr(area.a)["name"]["amenity"];
    nwr(area.a)["name"]["shop"];
    nwr(area.a)["name"]["tourism"];
    nwr(area.a)["name"]["craft"];
    nwr(area.a)["name"]["office"];
  );
  out tags center;
);`;

type Elemento = { type: string; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> };

const distritos = TAXONOMIA_TERRITORIAL.flatMap((p) => p.distritos.map((d) => ({ clave: normalizar(d.nombre), distritoSlug: d.slug, provinciaSlug: p.slug })));

const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
const repo = app.get<Repository<ProveedorEntity>>(getRepositoryToken(ProveedorEntity));

if (process.argv[2] === 'borrar') {
  const r = await repo.delete({ usuarioId: MARCA });
  console.log(`${r.affected ?? 0} negocios importados eliminados.`);
} else {
  const res = await fetch(process.env.OVERPASS_URL ?? 'https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'importador-directorio/1.0' },
    body: new URLSearchParams({ data: CONSULTA }),
  });
  if (!res.ok) throw new Error(`OpenStreetMap respondió ${res.status}; intenta de nuevo en unos minutos.`);
  const { elements } = (await res.json()) as { elements: Elemento[] };

  let zona: (typeof distritos)[number] | undefined;
  let nuevos = 0;
  let repetidos = 0;
  for (const e of elements) {
    const tags = e.tags ?? {};
    if (e.type === 'relation' && tags.boundary === 'administrative') {
      const nombre = normalizar(tags.name ?? '').replace(/^distrito (de )?/, '');
      zona = distritos.find((d) => d.clave === nombre);
      if (!zona) console.log(`Distrito no reconocido: ${tags.name}`);
      continue;
    }
    const tipo = clasificar(tags);
    const lat = e.lat ?? e.center?.lat;
    const lon = e.lon ?? e.center?.lon;
    if (!zona || !tipo || lat === undefined || lon === undefined || !tags.name) continue;
    const nombre = tags.name.trim().slice(0, 120);
    if (await repo.exists({ where: { razonSocialONombre: nombre, distritoSlug: zona.distritoSlug } })) {
      repetidos++;
      continue;
    }
    const guardado = await repo.save(
      repo.create({
        razonSocialONombre: nombre,
        ...tipo,
        provinciaSlug: zona.provinciaSlug,
        distritoSlug: zona.distritoSlug,
        descripcion: 'Datos tomados de © colaboradores de OpenStreetMap (licencia ODbL), sin verificar. ¿Es tu negocio? Pide el acceso al equipo.',
        direccionReferencial: [tags['addr:street'], tags['addr:housenumber']].filter(Boolean).join(' ') || undefined,
        horario: tags.opening_hours === '24/7' ? { veinticuatro: true, dias: [0, 1, 2, 3, 4, 5, 6] } : undefined,
        contacto: contacto(tags),
        estadoModeracion: 'aprobado',
        usuarioId: MARCA,
      }),
    );
    await repo.query('UPDATE proveedores SET ubicacion = ST_SetSRID(ST_MakePoint($1, $2), 4326) WHERE id = $3', [lon, lat, guardado.id]);
    nuevos++;
  }
  console.log(`${nuevos} negocios agregados desde OpenStreetMap (${repetidos} ya estaban).`);
}
await app.close();
