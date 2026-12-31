import { randomBytes } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { In, Like, type ObjectLiteral, type Repository } from 'typeorm';
import { correoDeWhatsapp } from '@moqugua/shared';
import { AppModule } from './app.module.js';
import { hoy } from './common/util.js';
import { ProveedorEntity } from './proveedores/proveedor.entity.js';
import { CobroEntity, EstadisticaDiaEntity, ReservaEntity } from './planes/planes.entity.js';
import { CuponEntity, LugarQrEntity, MovimientoEntity, ValeEntity } from './puntos/puntos.entity.js';
import { PropuestaEntity, SolicitudEntity } from './solicitudes/solicitud.entity.js';
import { UsuarioEntity } from './usuarios/usuario.entity.js';

// Demostración de servicios con cotización, planes, reservas, puntos y cupones. Todo lleva "(ejemplo)".
//   node dist/demo-fases.js          crea (o recrea) la demo y muestra las cuentas
//   node dist/demo-fases.js borrar   quita solo lo de la demo
// La clave (una sola para todas las cuentas de la demo) se genera al azar: el repositorio es público.
const CORREOS = ['demo@ejemplo.pe', 'picanteria@ejemplo.pe', 'hospedaje@ejemplo.pe'];
// [nombre, subcategoría, categoría, WhatsApp, distrito, aprobado, descripción]
const PRESTADORES = [
  ['Gasfitero Pedro', 'gasfiteria', 'oficios-y-hogar', '900000101', 'moquegua', true, 'Fugas, instalaciones y desatoros a domicilio.'],
  ['Gasfitería Marta', 'gasfiteria', 'oficios-y-hogar', '900000102', 'samegua', true, 'Reparaciones el mismo día.'],
  ['Electricista Ana', 'electricidad', 'oficios-y-hogar', '900000103', 'moquegua', true, 'Tableros, cableado y cortos.'],
  ['Carpintero Luis', 'carpinteria', 'oficios-y-hogar', '900000104', 'moquegua', true, 'Muebles a medida y puertas.'],
  ['Limpieza Carmen', 'limpieza', 'oficios-y-hogar', '900000105', 'moquegua', false, 'Limpieza de casas y oficinas.'],
  ['Delivery Rápido', 'couriers-y-delivery-local', 'transporte-y-movilidad', '900000106', 'moquegua', true, 'Encargos y compras en moto.'],
] as const;
const JUGADORES = [['Visitante', '900000001', 150], ['Carla', '900000002', 320], ['Jorge', '900000003', 90]] as const;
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
  await repo(PropuestaEntity).delete({ proveedorId: In(ids) });
  await cobros.delete({ proveedorId: In(ids) });
  await reservas.delete({ proveedorId: In(ids) });
  await dias.delete({ proveedorId: In(ids) });
  await proveedores.delete({ id: In(ids) });
}
const propuestas = repo(PropuestaEntity);
const pedidosDemo = await pedidos.findBy({ nombre: Like(MARCA) });
if (pedidosDemo.length) await propuestas.delete({ solicitudId: In(pedidosDemo.map((s) => s.id)) });
await pedidos.delete({ nombre: Like(MARCA) });
const correos = [...CORREOS, ...PRESTADORES.map((p) => correoDeWhatsapp(p[3]))];
const cuentas = [
  ...(await usuarios.findBy({ correo: In(correos) })),
  ...(await usuarios.findBy({ telefonoWhatsapp: In(JUGADORES.map((j) => j[1])), nombre: Like(MARCA) })),
];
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
  if (await usuarios.existsBy({ telefonoWhatsapp: In(JUGADORES.map((j) => j[1])) })) throw new Error('Un número de la demo ya tiene una cuenta real');
  const azar = () => randomBytes(5).toString('hex');
  // Con DEMO_CLAVE se puede fijar la clave desde el comando (no queda en el repositorio).
  const clave = process.env.DEMO_CLAVE || azar();
  if (clave.length < 8) throw new Error('DEMO_CLAVE debe tener 8 caracteres o más');
  const hash = await bcrypt.hash(clave, 10);
  const enDias = (n: number) => new Date(Date.parse(hoy()) + n * 86_400_000).toISOString().slice(0, 10);
  const cuenta = (correo: string) => usuarios.save(usuarios.create({ correo, passwordHash: hash, rol: 'proveedor' }));
  const ficha = (datos: Partial<ProveedorEntity>) =>
    proveedores.save(proveedores.create({ provinciaSlug: 'mariscal-nieto', distritoSlug: 'moquegua', contacto: { whatsapp: '900000000' }, estadoModeracion: 'aprobado', ...datos }));

  // Quienes ofrecen servicios (ingresan con su WhatsApp).
  const prestadores: ProveedorEntity[] = [];
  for (const [nombre, subcategoriaSlug, categoriaSlug, whatsapp, distritoSlug, aprobado, texto] of PRESTADORES) {
    const u = await cuenta(correoDeWhatsapp(whatsapp));
    prestadores.push(
      await ficha({ razonSocialONombre: `${nombre} (ejemplo)`, subcategoriaSlug, categoriaSlug, distritoSlug, contacto: { whatsapp }, descripcion: `Ficha de demostración. ${texto}`, estadoModeracion: aprobado ? 'aprobado' : 'pendiente', usuarioId: u.id, servicios: [{ nombre: 'Visita y diagnóstico', precio: 'S/ 20' }] }),
    );
  }

  // Negocios con local.
  const [bodegaCuenta, picanteriaCuenta, hospedajeCuenta] = [await cuenta(CORREOS[0]), await cuenta(CORREOS[1]), await cuenta(CORREOS[2])];
  const negocio = await ficha({ razonSocialONombre: 'Bodega El Alambique (ejemplo)', categoriaSlug: 'gastronomia-y-bebidas', subcategoriaSlug: 'bodegas-vitivinicolas', descripcion: 'Ficha de demostración. Catas y venta de vinos y piscos.', horario: { dias: [1, 2, 3, 4, 5, 6], abre: '09:00', cierra: '19:00' }, metodosPagoAceptados: ['efectivo', 'yape'], selloVerificado: true, plan: 'premium', planVence: enDias(30), usuarioId: bodegaCuenta.id });
  const otro = await ficha({ razonSocialONombre: 'Picantería Doña Rosa (ejemplo)', categoriaSlug: 'gastronomia-y-bebidas', subcategoriaSlug: 'picanterias', descripcion: 'Ficha de demostración. Comida típica moqueguana.', usuarioId: picanteriaCuenta.id });
  await ficha({ razonSocialONombre: 'Hospedaje Los Portales (ejemplo)', categoriaSlug: 'turismo-y-hospitalidad', subcategoriaSlug: 'hospedajes', descripcion: 'Ficha de demostración. Habitaciones cerca de la plaza.', plan: 'profesional', planVence: enDias(60), usuarioId: hospedajeCuenta.id });
  await dias.save([negocio, otro, ...prestadores].flatMap((p, i) => Array.from({ length: 14 }, (_, n) => ({ proveedorId: p.id, fecha: enDias(-n), visitas: 4 + ((n * 7 + i * 3) % 19), clics: (n + i) % 6 }))));
  await reservas.save(reservas.create({ proveedorId: negocio.id, codigo: randomBytes(3).toString('hex').toUpperCase(), nombre: 'Cliente de ejemplo', whatsapp: '900000000', fecha: enDias(3), hora: '11:00', detalle: 'Cata para dos personas' }));
  await cobros.save(cobros.create({ proveedorId: otro.id, plan: 'profesional', meses: 1, monto: 30, metodo: 'yape', operacion: `DEMO-${azar()}` }));

  // Pedidos de clientes: uno con dos precios, uno sin respuesta y uno ya elegido.
  const pedir = (nombre: string, subcategoriaSlug: string, categoriaSlug: string, descripcion: string) =>
    pedidos.save(pedidos.create({ nombre: `${nombre} (ejemplo)`, whatsapp: '900000000', categoriaSlug, subcategoriaSlug, provinciaSlug: 'mariscal-nieto', distritoSlug: 'moquegua', descripcion, publico: true, token: randomBytes(16).toString('hex') }));
  const ofrecer = (solicitudId: string, p: ProveedorEntity, precio: number, mensaje: string) => propuestas.save(propuestas.create({ solicitudId, proveedorId: p.id, precio, mensaje }));
  const [pedro, marta, ana, luis] = prestadores;
  const fuga = await pedir('Lucía', 'gasfiteria', 'oficios-y-hogar', 'Se rompió la tubería del lavadero, la necesito hoy.');
  await ofrecer(fuga.id, pedro, 80, 'Voy a las 5 p. m. Incluye materiales.');
  await ofrecer(fuga.id, marta, 65, 'Puedo ir mañana temprano.');
  const luz = await pedir('Mario', 'electricidad', 'oficios-y-hogar', 'Se va la luz cada vez que prendo la terma.');
  const puerta = await pedir('Elena', 'carpinteria', 'oficios-y-hogar', 'Arreglar una puerta que no cierra.');
  const elegida = await ofrecer(puerta.id, luis, 45, 'Voy el sábado por la mañana.');
  await pedidos.update(puerta.id, { elegidaId: elegida.id, estado: 'atendida' });
  await pedir('Hugo', 'bodegas-vitivinicolas', 'gastronomia-y-bebidas', 'Busco una cata de piscos para 8 personas este sábado.');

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
  for (const [nombre, telefonoWhatsapp, puntos] of JUGADORES) {
    const j = await usuarios.save(usuarios.create({ nombre: `${nombre} (ejemplo)`, telefonoWhatsapp, passwordHash: hash, rol: 'local' }));
    await movimientos.save(movimientos.create({ usuarioId: j.id, puntos, motivo: 'ajuste', referencia: 'demo', detalle: 'Puntos de demostración' }));
  }

  const sitio = process.env.CORS_ORIGIN?.split(',')[0] ?? '';
  console.log(`
Demo creada. Clave de TODAS las cuentas de la demo: ${clave}

OFRECEN SERVICIOS  ${sitio}/mi-negocio/ingresar  (usuario = WhatsApp)
${PRESTADORES.map((p) => `  ${p[3]}  ${p[0]}${p[5] ? '' : '  (sin aprobar)'}`).join('\n')}

NEGOCIOS  ${sitio}/mi-negocio/ingresar  (usuario = correo)
  demo@ejemplo.pe        Bodega El Alambique (Premium)
  picanteria@ejemplo.pe  Picantería Doña Rosa (pago por confirmar)
  hospedaje@ejemplo.pe   Hospedaje Los Portales (Profesional)

JUGADORES  ${sitio}/puntos  (usuario = WhatsApp)
${JUGADORES.map((j) => `  ${j[1]}  ${j[0]}, ${j[2]} puntos`).join('\n')}

PEDIDOS DE CLIENTES
  Con 2 precios, para elegir:  ${sitio}/pedido/${fuga.token}
  Sin respuestas todavía:      ${sitio}/pedido/${luz.token}
  Ya elegido:                  ${sitio}/pedido/${puerta.token}

Sellos QR
${sitios.map((s) => `  ${sitio}/checkin/${s.codigo}`).join('\n')}

Para quitar todo: node dist/demo-fases.js borrar`);
}
await app.close();
