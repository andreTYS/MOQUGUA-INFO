import { randomBytes } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { In, Like, type ObjectLiteral, type Repository } from 'typeorm';
import { AppModule } from './app.module.js';
import { hoy } from './common/util.js';
import { ProveedorEntity } from './proveedores/proveedor.entity.js';
import { CobroEntity, EstadisticaDiaEntity, ReservaEntity } from './planes/planes.entity.js';
import { CuponEntity, LugarQrEntity, MovimientoEntity, ValeEntity } from './puntos/puntos.entity.js';
import { PropuestaEntity, SolicitudEntity } from './solicitudes/solicitud.entity.js';
import { UsuarioEntity } from './usuarios/usuario.entity.js';

// Demostración de planes, reservas, puntos y cupones. Todo lleva "(ejemplo)".
//   node dist/demo-fases.js          crea (o recrea) la demo y muestra las claves
//   node dist/demo-fases.js borrar   quita solo lo de la demo
// Las claves se generan al azar en cada ejecución: el repositorio es público.
const CORREO = 'demo@ejemplo.pe';
const TELEFONO = '900000001';
const MARCA = '%(ejemplo)';

const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
const repo = <T extends ObjectLiteral>(e: new () => T) => app.get<Repository<T>>(getRepositoryToken(e));
const usuarios = repo(UsuarioEntity);
const proveedores = repo(ProveedorEntity);
const cupones = repo(CuponEntity);
const vales = repo(ValeEntity);
const lugares = repo(LugarQrEntity);
const movimientos = repo(MovimientoEntity);
const cobros = repo(CobroEntity);
const reservas = repo(ReservaEntity);
const dias = repo(EstadisticaDiaEntity);
const pedidos = repo(SolicitudEntity);

// Limpieza de una demo anterior.
const viejos = await proveedores.findBy({ razonSocialONombre: Like(MARCA) });
const ids = viejos.map((p) => p.id);
if (ids.length) {
  await cobros.delete({ proveedorId: In(ids) });
  await reservas.delete({ proveedorId: In(ids) });
  await dias.delete({ proveedorId: In(ids) });
  await proveedores.delete({ id: In(ids) });
}
const propuestas = repo(PropuestaEntity);
const pedidosDemo = await pedidos.findBy({ nombre: Like(MARCA) });
if (pedidosDemo.length) await propuestas.delete({ solicitudId: In(pedidosDemo.map((s) => s.id)) });
await pedidos.delete({ nombre: Like(MARCA) });
const cuentas = await usuarios.findBy([{ correo: CORREO }, { telefonoWhatsapp: TELEFONO, nombre: Like(MARCA) }]);
const idsCuentas = cuentas.map((u) => u.id);
const cuponesDemo = await cupones.findBy({ negocio: Like(MARCA) });
if (cuponesDemo.length) await vales.delete({ cuponId: In(cuponesDemo.map((c) => c.id)) });
await cupones.delete({ negocio: Like(MARCA) });
await lugares.delete({ nombre: Like(MARCA) });
if (idsCuentas.length) {
  await movimientos.delete({ usuarioId: In(idsCuentas) });
  await vales.delete({ usuarioId: In(idsCuentas) });
  await usuarios.delete({ id: In(idsCuentas) });
}

if (process.argv[2] === 'borrar') {
  console.log('Demo eliminada.');
} else {
  if (await usuarios.existsBy({ telefonoWhatsapp: TELEFONO })) throw new Error(`El número ${TELEFONO} ya tiene una cuenta real`);
  const clave = () => randomBytes(5).toString('hex');
  const claveDueno = clave();
  const claveJugador = clave();
  const enDias = (n: number) => new Date(Date.parse(hoy()) + n * 86_400_000).toISOString().slice(0, 10);

  const dueno = await usuarios.save(usuarios.create({ correo: CORREO, passwordHash: await bcrypt.hash(claveDueno, 10), rol: 'proveedor' }));
  const negocio = await proveedores.save(
    proveedores.create({
      razonSocialONombre: 'Bodega El Alambique (ejemplo)',
      categoriaSlug: 'gastronomia-y-bebidas',
      subcategoriaSlug: 'bodegas-vitivinicolas',
      provinciaSlug: 'mariscal-nieto',
      distritoSlug: 'moquegua',
      descripcion: 'Ficha de demostración (no existe). Catas y venta de vinos y piscos.',
      direccionReferencial: 'Dirección de ejemplo',
      horario: { dias: [1, 2, 3, 4, 5, 6], abre: '09:00', cierra: '19:00' },
      metodosPagoAceptados: ['efectivo', 'yape'],
      contacto: { whatsapp: '900000000' },
      estadoModeracion: 'aprobado',
      selloVerificado: true,
      plan: 'premium',
      planVence: enDias(30),
      usuarioId: dueno.id,
    }),
  );
  await dias.save(Array.from({ length: 14 }, (_, n) => ({ proveedorId: negocio.id, fecha: enDias(-n), visitas: 8 + ((n * 7) % 19), clics: (n * 3) % 6 })));
  await reservas.save(reservas.create({ proveedorId: negocio.id, codigo: randomBytes(3).toString('hex').toUpperCase(), nombre: 'Cliente de ejemplo', whatsapp: '900000000', fecha: enDias(3), hora: '11:00', detalle: 'Cata para dos personas' }));

  const tokenPedido = randomBytes(16).toString('hex');
  await pedidos.save(pedidos.create({ nombre: 'Lucía (ejemplo)', whatsapp: '900000000', categoriaSlug: 'gastronomia-y-bebidas', subcategoriaSlug: 'bodegas-vitivinicolas', provinciaSlug: 'mariscal-nieto', distritoSlug: 'moquegua', descripcion: 'Pedido de demostración: busco una cata de piscos para 8 personas este sábado.', publico: true, token: tokenPedido }));

  // Un segundo negocio con un pago por confirmar, para ver el flujo de Cobros.
  const otro = await proveedores.save(
    proveedores.create({
      razonSocialONombre: 'Picantería Doña Rosa (ejemplo)',
      categoriaSlug: 'gastronomia-y-bebidas',
      subcategoriaSlug: 'picanterias',
      provinciaSlug: 'mariscal-nieto',
      distritoSlug: 'moquegua',
      descripcion: 'Ficha de demostración (no existe). Comida típica moqueguana.',
      contacto: {},
      estadoModeracion: 'aprobado',
    }),
  );
  await cobros.save(cobros.create({ proveedorId: otro.id, plan: 'profesional', meses: 1, monto: 30, metodo: 'yape', operacion: `DEMO-${clave()}` }));

  await cupones.save(
    [
      { titulo: 'Copa de pisco de cortesía', negocio: 'Bodega El Alambique (ejemplo)', proveedorId: negocio.id, costo: 30, stock: 20 },
      { titulo: '10% en tu almuerzo', negocio: 'Picantería Doña Rosa (ejemplo)', proveedorId: otro.id, costo: 50, stock: 15 },
      { titulo: 'Postre gratis', negocio: 'Café de la Plaza (ejemplo)', proveedorId: null, costo: 80, stock: 5 },
    ].map((c) => cupones.create({ ...c, descripcion: 'Cupón de demostración: no se canjea en la realidad.', estado: 'activo' })),
  );
  const sitios = await lugares.save(
    ['Plaza de Armas (ejemplo)', 'Museo Contisuyo (ejemplo)'].map((nombre) => lugares.create({ nombre, codigo: randomBytes(8).toString('hex'), puntos: 25 })),
  );

  const jugador = await usuarios.save(usuarios.create({ nombre: 'Visitante (ejemplo)', telefonoWhatsapp: TELEFONO, passwordHash: await bcrypt.hash(claveJugador, 10), rol: 'local' }));
  await movimientos.save(movimientos.create({ usuarioId: jugador.id, puntos: 150, motivo: 'ajuste', referencia: 'demo', detalle: 'Puntos de demostración' }));

  const sitio = process.env.CORS_ORIGIN?.split(',')[0] ?? '';
  console.log(`
Demo creada.

Jugador   ${sitio}/puntos              WhatsApp ${TELEFONO}   clave ${claveJugador}
Dueño     ${sitio}/mi-negocio/ingresar  ${CORREO}   clave ${claveDueno}
Pedido    ${sitio}/pedido/${tokenPedido}
Sello QR  ${sitios.map((s) => `${sitio}/checkin/${s.codigo}`).join('\n          ')}

En el panel: Cobros (un pago por confirmar) y Puntos (cupones y QR).
Para quitar todo: node dist/demo-fases.js borrar`);
}
await app.close();
