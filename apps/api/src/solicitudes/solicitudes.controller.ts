import { BadRequestException, Body, Controller, Delete, Get, HttpException, Ip, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiTags } from '@nestjs/swagger';
import { Equals, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { Repository } from 'typeorm';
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
  @Equals(true, { message: 'Debes autorizar el envío de tus datos' })
  aceptaCompartir!: boolean;
}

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

    const { aceptaCompartir: _, ...datos } = dto;
    const creada = await this.solicitudes.save(
      this.solicitudes.create({ ...datos, categoriaSlug: categoria.slug, provinciaSlug: provincia.slug }),
    );
    await this.consentimientos.registrar({ usuarioId: `solicitud:${creada.id}`, tipoDocumento: 'politica_de_privacidad', aceptado: true, ip });
    return { recibido: true };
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
        return { ...s, sugeridos };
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
