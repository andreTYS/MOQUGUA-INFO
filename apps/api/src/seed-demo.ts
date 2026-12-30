import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { TAXONOMIA_TERRITORIAL } from '@moqugua/shared';
import { AppModule } from './app.module.js';
import { ProveedorEntity } from './proveedores/proveedor.entity.js';
import { LineaEntity } from './transporte/linea.entity.js';
import { PremioEntity } from './juegos/juegos.entity.js';

// Negocios FICTICIOS para revisar el diseño en sitios de prueba.
//   node dist/seed-demo.js          crea (o recrea) los ejemplos
//   node dist/seed-demo.js borrar   los elimina sin tocar los negocios reales
// Sin teléfonos, para no dirigir mensajes a desconocidos. Con DEMO_WHATSAPP=<tu número>
// se puede probar el botón de contacto.
const MARCA = 'demo';

const TIPOS = [
  ['Gasfitería', 'oficios-y-hogar', 'gasfiteria', 'Instalaciones, fugas y mantenimiento a domicilio.'],
  ['Picantería', 'gastronomia-y-bebidas', 'picanterias', 'Comida típica moqueguana preparada al día.'],
  ['Minimarket', 'comercio-y-abastecimiento', 'minimarkets', 'Abarrotes, bebidas y productos de primera necesidad.'],
  ['Hospedaje', 'turismo-y-hospitalidad', 'hospedajes', 'Habitaciones cómodas para viajeros.'],
  ['Movilidad', 'transporte-y-movilidad', 'movilidad-turistica-privada', 'Traslados y paseos por la zona.'],
  ['Consultorio', 'servicios-profesionales-y-salud', 'consultorios', 'Atención con cita previa.'],
  ['Electricista', 'oficios-y-hogar', 'electricidad', 'Cableado, tableros y reparaciones.'],
  ['Bodega de Pisco', 'gastronomia-y-bebidas', 'bodegas-vitivinicolas', 'Catas y venta de vinos y piscos.'],
  ['Farmacia', 'comercio-y-abastecimiento', 'farmacias', 'Medicamentos y cuidado personal.'],
];

const COORDENADAS: Record<string, [number, number]> = {
  moquegua: [-70.93, -17.19],
  ilo: [-71.34, -17.64],
  omate: [-70.97, -16.67],
};

const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
const repo = app.get<Repository<ProveedorEntity>>(getRepositoryToken(ProveedorEntity));
await repo.delete({ usuarioId: MARCA });
// Incluye los de prueba a los que se les haya dado una cuenta.
await repo.delete({ descripcion: Like('Negocio de ejemplo (no existe)%') });

const lineas = app.get<Repository<LineaEntity>>(getRepositoryToken(LineaEntity));
const premios = app.get<Repository<PremioEntity>>(getRepositoryToken(PremioEntity));
await lineas.delete({ nombre: Like('%(ejemplo)') });
await premios.update({ negocio: 'Negocio de ejemplo' }, { activo: false });

if (process.argv[2] === 'borrar') {
  console.log('Negocios de prueba eliminados.');
} else {
  const distritos = TAXONOMIA_TERRITORIAL.flatMap((p) => p.distritos.map((d) => ({ ...d, provinciaSlug: p.slug })));
  const whatsapp = process.env.DEMO_WHATSAPP;
  let total = 0;
  for (const [i, d] of distritos.entries()) {
    // Las capitales de provincia reciben más variedad.
    const cuantos = COORDENADAS[d.slug] ? TIPOS.length : 2;
    for (let n = 0; n < cuantos; n++) {
      const [nombre, categoriaSlug, subcategoriaSlug, descripcion] = TIPOS[(i + n) % TIPOS.length];
      const guardado = await repo.save(
        repo.create({
          razonSocialONombre: `${nombre} Demo ${d.nombre}`,
          categoriaSlug,
          subcategoriaSlug,
          provinciaSlug: d.provinciaSlug,
          distritoSlug: d.slug,
          descripcion: `Negocio de ejemplo (no existe). ${descripcion}`,
          direccionReferencial: 'Dirección de ejemplo',
          horariosAtencion: 'Lun a sáb, 8:00 a 18:00',
          horario: n === 1 ? { veinticuatro: true, dias: [0, 1, 2, 3, 4, 5, 6] } : { dias: [1, 2, 3, 4, 5, 6], abre: '08:00', cierra: '18:00' },
          servicios: [{ nombre: 'Atención de ejemplo', precio: 'S/ 20' }],
          metodosPagoAceptados: ['efectivo', 'yape', 'plin'],
          contacto: whatsapp ? { whatsapp } : {},
          estadoModeracion: 'aprobado',
          selloVerificado: n === 0 && Boolean(COORDENADAS[d.slug]),
          usuarioId: MARCA,
        }),
      );
      const punto = COORDENADAS[d.slug];
      if (punto) {
        await repo.query('UPDATE proveedores SET ubicacion = ST_SetSRID(ST_MakePoint($1, $2), 4326) WHERE id = $3', [
          punto[0] + n * 0.002,
          punto[1] + n * 0.001,
          guardado.id,
        ]);
      }
      total++;
    }
  }
  // Recorridos inventados, solo para revisar el mapa.
  await lineas.save([
    { nombre: 'Línea A (ejemplo)', color: '#d91a50', provinciaSlug: 'mariscal-nieto', pasaje: 'S/ 1.00', idaYVuelta: true, recorrido: [[-17.2, -70.945], [-17.195, -70.935], [-17.19, -70.93], [-17.185, -70.92]] },
    { nombre: 'Línea B (ejemplo)', color: '#0f766e', provinciaSlug: 'mariscal-nieto', pasaje: 'S/ 1.20', idaYVuelta: true, recorrido: [[-17.19, -70.93], [-17.18, -70.935], [-17.17, -70.94]] },
  ]);
  await premios.save({ titulo: 'Copa de pisco (ejemplo)', negocio: 'Negocio de ejemplo', condiciones: 'Premio de prueba: no se canjea.', cantidad: 20 });
  console.log(`${total} negocios de prueba creados en ${distritos.length} distritos.`);
}
await app.close();
