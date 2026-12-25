import { Body, Controller, Get, HttpException, Ip, NotFoundException, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiTags } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { SolicitudArcoEntity } from '../consentimientos/solicitud-arco.entity.js';
import { ProveedorEntity } from '../proveedores/proveedor.entity.js';
import { ReporteEntity } from './reporte.entity.js';

export class CrearReporteDto {
  @IsIn(['cerrado', 'telefono', 'direccion', 'horario', 'otro'])
  motivo!: string;

  @IsOptional() @IsString() @MaxLength(400)
  detalle?: string;
}

export class CrearArcoDto {
  @IsString() @MinLength(2) @MaxLength(80)
  nombre!: string;

  @IsString() @MinLength(6) @MaxLength(120)
  contacto!: string;

  @IsIn(['acceso', 'rectificacion', 'cancelacion', 'oposicion'])
  tipo!: 'acceso' | 'rectificacion' | 'cancelacion' | 'oposicion';

  @IsOptional() @IsString() @MaxLength(600)
  detalle?: string;
}

@ApiTags('atencion')
@Controller()
export class AtencionController {
  // Freno simple contra spam: 5 envíos por IP cada hora (en memoria).
  private readonly envios = new Map<string, number[]>();

  constructor(
    @InjectRepository(ReporteEntity) private readonly reportes: Repository<ReporteEntity>,
    @InjectRepository(SolicitudArcoEntity) private readonly arco: Repository<SolicitudArcoEntity>,
    @InjectRepository(ProveedorEntity) private readonly proveedores: Repository<ProveedorEntity>,
  ) {}

  private frenar(ip: string) {
    const recientes = (this.envios.get(ip) ?? []).filter((t) => Date.now() - t < 3_600_000);
    if (recientes.length >= 5) throw new HttpException('Demasiados envíos; intenta más tarde', 429);
    this.envios.set(ip, [...recientes, Date.now()]);
  }

  @Post('proveedores/:id/reportes')
  async reportar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CrearReporteDto, @Ip() ip: string) {
    this.frenar(ip);
    if (!(await this.proveedores.exists({ where: { id, estadoModeracion: 'aprobado' } }))) {
      throw new NotFoundException('Proveedor no encontrado');
    }
    await this.reportes.save(this.reportes.create({ proveedorId: id, ...dto }));
    return { recibido: true };
  }

  // Derechos ARCO (Ley N° 29733, PRD secc. 4.7).
  @Post('solicitudes-arco')
  async solicitarArco(@Body() dto: CrearArcoDto, @Ip() ip: string) {
    this.frenar(ip);
    await this.arco.save(this.arco.create({ usuarioId: dto.contacto, ...dto }));
    return { recibido: true };
  }

  @Get('admin/reportes')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async listarReportes() {
    const lista = await this.reportes.find({ where: { estado: 'pendiente' }, order: { creadoEn: 'ASC' }, take: 200 });
    return Promise.all(
      lista.map(async (r) => ({
        ...r,
        negocio: (await this.proveedores.findOne({ where: { id: r.proveedorId } }))?.razonSocialONombre ?? '—',
      })),
    );
  }

  @Patch('admin/reportes/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async atenderReporte(@Param('id', ParseUUIDPipe) id: string) {
    await this.reportes.update(id, { estado: 'atendido' });
  }

  @Get('admin/arco')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  listarArco() {
    return this.arco.find({ order: { estado: 'DESC', creadoEn: 'ASC' }, take: 200 });
  }

  @Patch('admin/arco/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async atenderArco(@Param('id', ParseUUIDPipe) id: string) {
    await this.arco.update(id, { estado: 'atendida', atendidoEn: new Date() });
  }
}
