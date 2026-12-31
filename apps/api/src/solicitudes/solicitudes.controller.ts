import { BadRequestException, Body, Controller, Delete, Get, HttpException, Ip, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards, ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiTags } from '@nestjs/swagger';
import { Equals, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { MoreThan, Repository } from 'typeorm';
import { CATEGORIAS_PRINCIPALES, TAXONOMIA_TERRITORIAL } from '@moqugua/shared';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { ConsentimientosService } from '../consentimientos/consentimientos.service.js';
import { ProveedorEntity } from '../proveedores/proveedor.entity.js';
import { SolicitudEntity } from './solicitud.entity.js';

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
const MAXIMO = 3;

@ApiTags('solicitudes')
@Controller()
export class SolicitudesController {
  // Freno simple contra spam: 3 pedidos por IP cada hora (en memoria).
  private readonly envios = new Map<string, number[]>();

  constructor(
    @InjectRepository(SolicitudEntity) private readonly solicitudes: Repository<SolicitudEntity>,
    @InjectRepository(ProveedorEntity) private readonly proveedores: Repository<ProveedorEntity>,
    private readonly consentimientos: ConsentimientosService,
  ) {}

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
      this.solicitudes.create({ ...datos, categoriaSlug: categoria.slug, provinciaSlug: provincia.slug, publico: true }),
    );
    await this.consentimientos.registrar({ usuarioId: `solicitud:${creada.id}`, tipoDocumento: 'politica_de_privacidad', aceptado: true, ip });
    return { recibido: true };
  }

  // Solo proveedores ya aprobados: cualquiera puede registrarse y aquí hay teléfonos.
  private async proveedorPropio(id: string, usuarioId: string) {
    const p = await this.proveedores.findOneBy({ id, usuarioId });
    if (!p) throw new NotFoundException();
    if (p.estadoModeracion !== 'aprobado') throw new ForbiddenException('Tu ficha todavía no está aprobada');
    return p;
  }

  private vista(s: SolicitudEntity, proveedorId: string) {
    const tomado = s.interesados.includes(proveedorId);
    return {
      id: s.id,
      nombre: s.nombre.split(' ')[0],
      subcategoriaSlug: s.subcategoriaSlug,
      distritoSlug: s.distritoSlug,
      descripcion: s.descripcion,
      creadoEn: s.creadoEn,
      cupos: Math.max(0, MAXIMO - s.interesados.length),
      // El número solo aparece para quien ya tomó el pedido.
      whatsapp: tomado ? s.whatsapp : null,
    };
  }

  // Pedidos abiertos del mismo servicio en la provincia, de los últimos 30 días.
  @Get('mi-negocio/:id/pedidos')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('proveedor')
  async paraProveedor(@Param('id', ParseUUIDPipe) id: string, @Req() req: Peticion) {
    const p = await this.proveedorPropio(id, req.user.userId);
    const lista = await this.solicitudes.find({
      where: {
        publico: true,
        estado: 'nueva',
        provinciaSlug: p.provinciaSlug,
        ...(p.subcategoriaSlug ? { subcategoriaSlug: p.subcategoriaSlug } : { categoriaSlug: p.categoriaSlug }),
        creadoEn: MoreThan(new Date(Date.now() - 30 * 86_400_000)),
      },
      order: { creadoEn: 'DESC' },
      take: 50,
    });
    return lista.filter((s) => s.interesados.length < MAXIMO || s.interesados.includes(id)).map((s) => this.vista(s, id));
  }

  @Post('mi-negocio/:id/pedidos/:pedidoId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('proveedor')
  async tomar(@Param('id', ParseUUIDPipe) id: string, @Param('pedidoId', ParseUUIDPipe) pedidoId: string, @Req() req: Peticion) {
    const p = await this.proveedorPropio(id, req.user.userId);
    // Con la fila bloqueada, dos proveedores a la vez no pueden pasar el máximo.
    return this.solicitudes.manager.transaction(async (m) => {
      const s = await m.findOne(SolicitudEntity, { where: { id: pedidoId }, lock: { mode: 'pessimistic_write' } });
      const coincide = s && s.publico && s.estado === 'nueva' && s.provinciaSlug === p.provinciaSlug && (p.subcategoriaSlug ? s.subcategoriaSlug === p.subcategoriaSlug : s.categoriaSlug === p.categoriaSlug);
      if (!coincide) throw new NotFoundException('Ese pedido ya no está disponible');
      if (!s.interesados.includes(id)) {
        if (s.interesados.length >= MAXIMO) throw new ConflictException('Ya lo tomaron 3 proveedores');
        s.interesados = [...s.interesados, id];
        await m.save(s);
      }
      return this.vista(s, id);
    });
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
        return { ...s, sugeridos, respondieron: s.interesados.length };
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
    await this.solicitudes.delete(id);
  }
}
