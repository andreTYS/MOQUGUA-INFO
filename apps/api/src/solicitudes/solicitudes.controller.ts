import { BadRequestException, Body, Controller, Delete, Get, HttpException, Ip, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards, ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiTags } from '@nestjs/swagger';
import { randomBytes } from 'node:crypto';
import { Equals, IsNumber, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';
import { In, IsNull, MoreThan, Not, Repository } from 'typeorm';
import { CATEGORIAS_PRINCIPALES, TAXONOMIA_TERRITORIAL } from '@moqugua/shared';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { ConsentimientosService } from '../consentimientos/consentimientos.service.js';
import { ProveedorEntity } from '../proveedores/proveedor.entity.js';
import { PropuestaEntity, SolicitudEntity } from './solicitud.entity.js';
import { AvisosService } from '../avisos/avisos.service.js';

const distrito = (slug: string) => TAXONOMIA_TERRITORIAL.flatMap((p) => p.distritos).find((d) => d.slug === slug)?.nombre ?? slug;
const subcategoria = (slug: string) => CATEGORIAS_PRINCIPALES.flatMap((c) => c.subcategorias).find((s) => s.slug === slug)?.nombre ?? slug;

export class CrearSolicitudDto {
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  nombre!: string;

  @Matches(/^9\d{8}$/, { message: 'Escribe un WhatsApp de 9 dígitos que empiece en 9' })
  whatsapp!: string;

  @IsString()
  subcategoriaSlug!: string;

  @IsString()
  distritoSlug!: string;

  @IsString()
  @MinLength(10)
  @MaxLength(600)
  descripcion!: string;

  // Consentimiento expreso para pasar sus datos a los negocios (Ley N° 29733).
  @Equals(true, { message: 'Debes autorizar que los proveedores vean tu pedido' })
  aceptaProveedores!: boolean;
}

type Peticion = { user: { userId: string } };
// Tope de propuestas por pedido.
const MAXIMO = 10;

export class PropuestaDto {
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  @Max(1_000_000)
  precio!: number;

  @IsString()
  @MinLength(5)
  @MaxLength(300)
  mensaje!: string;
}

@ApiTags('solicitudes')
@Controller()
export class SolicitudesController {
  // Freno simple contra spam: 3 pedidos por IP cada hora (en memoria).
  private readonly envios = new Map<string, number[]>();

  constructor(
    @InjectRepository(SolicitudEntity) private readonly solicitudes: Repository<SolicitudEntity>,
    @InjectRepository(PropuestaEntity) private readonly propuestas: Repository<PropuestaEntity>,
    @InjectRepository(ProveedorEntity) private readonly proveedores: Repository<ProveedorEntity>,
    private readonly consentimientos: ConsentimientosService,
    private readonly avisos: AvisosService,
  ) {}

  // Sin datos del cliente en el texto: se ve en la pantalla bloqueada.
  private async avisarProveedores(s: SolicitudEntity) {
    const fichas = await this.proveedores.find({ where: { provinciaSlug: s.provinciaSlug, categoriaSlug: s.categoriaSlug, usuarioId: Not(IsNull()), estadoModeracion: Not('rechazado') } });
    this.avisos.avisar(
      fichas.filter((p) => this.coincide(s, p)).map((p) => `proveedor:${p.id}:${p.usuarioId}`),
      { titulo: `Nuevo pedido: ${subcategoria(s.subcategoriaSlug)}`, texto: `En ${distrito(s.distritoSlug)}. Entra y manda tu precio.`, ruta: '/mi-negocio' },
    );
  }

  @Post('solicitudes')
  async crear(@Body() dto: CrearSolicitudDto, @Ip() ip: string) {
    const categoria = CATEGORIAS_PRINCIPALES.find((c) => c.subcategorias.some((s) => s.slug === dto.subcategoriaSlug));
    const provincia = TAXONOMIA_TERRITORIAL.find((p) => p.distritos.some((d) => d.slug === dto.distritoSlug));
    if (!categoria || !provincia) throw new BadRequestException('Servicio o distrito no válido');
    const recientes = (this.envios.get(ip) ?? []).filter((t) => Date.now() - t < 3_600_000);
    if (recientes.length >= 3) throw new HttpException('Demasiados pedidos; intenta más tarde', 429);
    this.envios.set(ip, [...recientes, Date.now()]);

    const { aceptaProveedores: _, ...datos } = dto;
    const creada = await this.solicitudes.save(
      this.solicitudes.create({ ...datos, categoriaSlug: categoria.slug, provinciaSlug: provincia.slug, publico: true, token: randomBytes(16).toString('hex') }),
    );
    await this.consentimientos.registrar({ usuarioId: `solicitud:${creada.id}`, tipoDocumento: 'politica_de_privacidad', aceptado: true, ip });
    void this.avisarProveedores(creada).catch(() => {});
    return { recibido: true, token: creada.token };
  }

  // Los recién registrados también cotizan (no ven teléfonos); los rechazados no.
  private async proveedorPropio(id: string, usuarioId: string) {
    const p = await this.proveedores.findOneBy({ id, usuarioId });
    if (!p) throw new NotFoundException();
    if (p.estadoModeracion === 'rechazado') throw new ForbiddenException('Tu ficha fue rechazada');
    return p;
  }

  private coincide(s: SolicitudEntity, p: ProveedorEntity) {
    return s.publico && s.provinciaSlug === p.provinciaSlug && (p.subcategoriaSlug ? s.subcategoriaSlug === p.subcategoriaSlug : s.categoriaSlug === p.categoriaSlug);
  }

  private vista(s: SolicitudEntity, mia: PropuestaEntity | null) {
    const elegido = !!mia && s.elegidaId === mia.id;
    return {
      id: s.id,
      nombre: s.nombre.split(' ')[0],
      subcategoriaSlug: s.subcategoriaSlug,
      distritoSlug: s.distritoSlug,
      descripcion: s.descripcion,
      creadoEn: s.creadoEn,
      propuesta: mia && { precio: mia.precio, mensaje: mia.mensaje },
      resultado: elegido ? 'elegido' : s.estado === 'nueva' ? 'abierto' : s.elegidaId ? 'otro' : 'cerrado',
      // El número solo lo ve el proveedor que el cliente eligió.
      whatsapp: elegido ? s.whatsapp : null,
    };
  }

  // Pedidos abiertos de su servicio en la provincia (30 días) y aquellos donde ya cotizó.
  @Get('mi-negocio/:id/pedidos')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('proveedor')
  async paraProveedor(@Param('id', ParseUUIDPipe) id: string, @Req() req: Peticion) {
    const p = await this.proveedorPropio(id, req.user.userId);
    const desde = MoreThan(new Date(Date.now() - 30 * 86_400_000));
    const mias = await this.propuestas.find({ where: { proveedorId: id, creadoEn: desde } });
    const abiertos = await this.solicitudes.find({
      where: {
        publico: true,
        estado: 'nueva',
        provinciaSlug: p.provinciaSlug,
        ...(p.subcategoriaSlug ? { subcategoriaSlug: p.subcategoriaSlug } : { categoriaSlug: p.categoriaSlug }),
        creadoEn: desde,
      },
      order: { creadoEn: 'DESC' },
      take: 50,
    });
    const cerrados = await this.solicitudes.find({ where: { id: In(mias.map((m) => m.solicitudId)), estado: 'atendida' }, order: { creadoEn: 'DESC' }, take: 10 });
    return [...abiertos, ...cerrados].map((s) => this.vista(s, mias.find((m) => m.solicitudId === s.id) ?? null));
  }

  // Envía o corrige la cotización mientras el pedido siga abierto.
  @Post('mi-negocio/:id/pedidos/:pedidoId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('proveedor')
  async cotizar(@Param('id', ParseUUIDPipe) id: string, @Param('pedidoId', ParseUUIDPipe) pedidoId: string, @Body() dto: PropuestaDto, @Req() req: Peticion) {
    const p = await this.proveedorPropio(id, req.user.userId);
    if (!p.contacto?.whatsapp) throw new BadRequestException('Agrega tu WhatsApp en tu ficha para poder cotizar');
    let pedido: SolicitudEntity | null = null;
    const vista = await this.solicitudes.manager.transaction(async (m) => {
      const s = await m.findOne(SolicitudEntity, { where: { id: pedidoId }, lock: { mode: 'pessimistic_write' } });
      if (!s || !this.coincide(s, p)) throw new NotFoundException('Ese pedido ya no está disponible');
      if (s.estado !== 'nueva') throw new ConflictException('El cliente ya cerró este pedido');
      let mia = await m.findOneBy(PropuestaEntity, { solicitudId: s.id, proveedorId: id });
      if (!mia) {
        if ((await m.countBy(PropuestaEntity, { solicitudId: s.id })) >= MAXIMO) throw new ConflictException('Este pedido ya tiene suficientes propuestas');
        mia = m.create(PropuestaEntity, { solicitudId: s.id, proveedorId: id });
        pedido = s;
      }
      Object.assign(mia, { precio: dto.precio, mensaje: dto.mensaje.trim() });
      return this.vista(s, await m.save(mia));
    });
    // Se avisa al cliente una vez por proveedor, ya con la propuesta guardada.
    const nuevo = pedido as SolicitudEntity | null;
    if (nuevo?.token) this.avisos.avisar([`pedido:${nuevo.id}`], { titulo: 'Te llegó un precio', texto: `S/ ${dto.precio} de ${p.razonSocialONombre}`, ruta: `/pedido/${nuevo.token}` });
    return vista;
  }

  private async porToken(token: string) {
    const s = /^[0-9a-f]{32}$/.test(token) ? await this.solicitudes.findOneBy({ token }) : null;
    if (!s) throw new NotFoundException('No encontramos ese pedido');
    return s;
  }

  // Lo que ve el cliente con su enlace privado.
  @Get('pedidos/:token')
  async ver(@Param('token') token: string) {
    const s = await this.porToken(token);
    const lista = await this.propuestas.find({ where: { solicitudId: s.id }, order: { precio: 'ASC' } });
    const negocios = await this.proveedores.findBy({ id: In(lista.map((x) => x.proveedorId)), estadoModeracion: Not('rechazado') });
    const notas: { id: string; promedio: number; total: number }[] = negocios.length
      ? await this.solicitudes.manager.query(`SELECT proveedor_id AS id, round(avg(estrellas), 1)::float AS promedio, count(*)::int AS total FROM resenas WHERE estado = 'aprobado' AND proveedor_id = ANY($1) GROUP BY proveedor_id`, [negocios.map((n) => n.id)])
      : [];
    return {
      subcategoriaSlug: s.subcategoriaSlug,
      distritoSlug: s.distritoSlug,
      descripcion: s.descripcion,
      abierto: s.estado === 'nueva',
      elegida: s.elegidaId,
      propuestas: lista.flatMap((x) => {
        const n = negocios.find((y) => y.id === x.proveedorId);
        if (!n) return [];
        const nota = notas.find((y) => y.id === n.id);
        return [{
          id: x.id,
          precio: x.precio,
          mensaje: x.mensaje,
          negocio: { id: n.id, nombre: n.razonSocialONombre, sello: n.selloVerificado, nuevo: n.estadoModeracion !== 'aprobado', promedio: nota?.promedio ?? null, resenas: nota?.total ?? 0 },
          whatsapp: s.elegidaId === x.id ? (n.contacto?.whatsapp ?? null) : null,
        }];
      }),
    };
  }

  @Post('pedidos/:token/elegir/:propuestaId')
  async elegir(@Param('token') token: string, @Param('propuestaId', ParseUUIDPipe) propuestaId: string) {
    const { id } = await this.porToken(token);
    await this.solicitudes.manager.transaction(async (m) => {
      const s = await m.findOneOrFail(SolicitudEntity, { where: { id }, lock: { mode: 'pessimistic_write' } });
      if (s.estado !== 'nueva') throw new ConflictException('Este pedido ya está cerrado');
      if (!(await m.existsBy(PropuestaEntity, { id: propuestaId, solicitudId: id }))) throw new NotFoundException();
      await m.update(SolicitudEntity, id, { elegidaId: propuestaId, estado: 'atendida' });
    });
    const elegida = await this.propuestas.findOneBy({ id: propuestaId });
    const ganador = elegida && (await this.proveedores.findOneBy({ id: elegida.proveedorId }));
    if (ganador) this.avisos.avisar([`proveedor:${ganador.id}:${ganador.usuarioId}`], { titulo: '¡Te eligieron!', texto: 'Entra para ver el WhatsApp del cliente.', ruta: '/mi-negocio' });
    return this.ver(token);
  }

  // El cliente ya no lo necesita.
  @Post('pedidos/:token/cerrar')
  async cerrar(@Param('token') token: string) {
    const s = await this.porToken(token);
    await this.solicitudes.update({ id: s.id, estado: 'nueva' }, { estado: 'atendida' });
    return this.ver(token);
  }

  // Cada pedido llega con hasta 3 negocios sugeridos: mismo distrito primero,
  // luego la provincia, y los verificados antes que el resto.
  @Get('admin/solicitudes')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async listar() {
    const lista = await this.solicitudes.find({ order: { estado: 'DESC', creadoEn: 'DESC' }, take: 100 });
    return Promise.all(
      lista.map(async (s) => {
        const candidatos = await this.proveedores.find({
          where: { estadoModeracion: 'aprobado', subcategoriaSlug: s.subcategoriaSlug },
          order: { selloVerificado: 'DESC', creadoEn: 'ASC' },
        });
        const cercania = (p: ProveedorEntity) => (p.distritoSlug === s.distritoSlug ? 0 : p.provinciaSlug === s.provinciaSlug ? 1 : 2);
        const sugeridos = candidatos
          .filter((p) => cercania(p) < 2)
          .sort((a, b) => cercania(a) - cercania(b))
          .slice(0, 3)
          .map((p) => ({ id: p.id, nombre: p.razonSocialONombre, whatsapp: p.contacto?.whatsapp ?? null }));
        const { token: _, ...datos } = s;
        return { ...datos, sugeridos, propuestas: await this.propuestas.countBy({ solicitudId: s.id }) };
      }),
    );
  }

  @Patch('admin/solicitudes/:id/atendida')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async atender(@Param('id', ParseUUIDPipe) id: string) {
    await this.solicitudes.update(id, { estado: 'atendida' });
  }

  @Delete('admin/solicitudes/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async borrar(@Param('id', ParseUUIDPipe) id: string) {
    await this.avisos.olvidar(`pedido:${id}`);
    await this.propuestas.delete({ solicitudId: id });
    await this.solicitudes.delete(id);
  }
}
