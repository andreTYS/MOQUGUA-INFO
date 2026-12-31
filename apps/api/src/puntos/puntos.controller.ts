import { BadRequestException, Body, ConflictException, Controller, Delete, Get, NotFoundException, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiTags } from '@nestjs/swagger';
import { IsIn, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';
import { randomBytes } from 'node:crypto';
import { In, Repository } from 'typeorm';
import { planVigente } from '@moqugua/shared';
import { AjustesService } from '../ajustes/ajustes.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { hoy } from '../common/util.js';
import { ConsentimientoEntity } from '../consentimientos/consentimiento.entity.js';
import { ProveedorEntity } from '../proveedores/proveedor.entity.js';
import { UsuarioEntity } from '../usuarios/usuario.entity.js';
import { CuponEntity, LugarQrEntity, MovimientoEntity, ValeEntity } from './puntos.entity.js';

type Peticion = { user: { userId: string } };

class CuponNegocioDto {
  @IsString() @MinLength(3) @MaxLength(100) titulo!: string;
  @IsString() @MinLength(5) @MaxLength(300) descripcion!: string;
  @IsInt() @Min(1) @Max(10_000) stock!: number;
  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) venceEl?: string;
}

class CuponDto extends CuponNegocioDto {
  @IsString() @MinLength(2) @MaxLength(100) negocio!: string;
  @IsInt() @Min(1) @Max(1_000_000) costo!: number;
}

class PublicarCuponDto {
  @IsInt() @Min(1) @Max(1_000_000) costo!: number;
  @IsIn(['activo', 'pausado']) estado!: 'activo' | 'pausado';
}

class LugarDto {
  @IsString() @MinLength(3) @MaxLength(80) nombre!: string;
  @IsInt() @Min(1) @Max(10_000) puntos!: number;
}

class CodigoValeDto {
  @Matches(/^[0-9A-Fa-f]{8}$/, { message: 'El código tiene 8 letras o números' }) codigo!: string;
}

@ApiTags('puntos')
@Controller()
export class PuntosController {
  constructor(
    @InjectRepository(CuponEntity) private readonly cupones: Repository<CuponEntity>,
    @InjectRepository(ValeEntity) private readonly vales: Repository<ValeEntity>,
    @InjectRepository(LugarQrEntity) private readonly lugares: Repository<LugarQrEntity>,
    @InjectRepository(MovimientoEntity) private readonly movimientos: Repository<MovimientoEntity>,
    @InjectRepository(ProveedorEntity) private readonly proveedores: Repository<ProveedorEntity>,
    @InjectRepository(UsuarioEntity) private readonly usuarios: Repository<UsuarioEntity>,
    @InjectRepository(ConsentimientoEntity) private readonly consentimientos: Repository<ConsentimientoEntity>,
    private readonly ajustes: AjustesService,
  ) {}

  private async propio(id: string, usuarioId: string) {
    const p = await this.proveedores.findOneBy({ id, usuarioId });
    if (!p) throw new NotFoundException('Negocio no encontrado');
    return p;
  }

  private async conUsados(cupones: CuponEntity[]) {
    const vales = cupones.length ? await this.vales.findBy({ cuponId: In(cupones.map((c) => c.id)) }) : [];
    return cupones.map((c) => ({ ...c, canjeados: vales.filter((v) => v.cuponId === c.id).length, usados: vales.filter((v) => v.cuponId === c.id && v.estado === 'usado').length }));
  }

  @Get('mi-negocio/:id/cupones')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('proveedor')
  async misCupones(@Param('id', ParseUUIDPipe) id: string, @Req() req: Peticion) {
    await this.propio(id, req.user.userId);
    return this.conUsados(await this.cupones.find({ where: { proveedorId: id }, order: { creadoEn: 'DESC' } }));
  }

  @Post('mi-negocio/:id/cupones')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('proveedor')
  async crearPropio(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CuponNegocioDto, @Req() req: Peticion) {
    const p = await this.propio(id, req.user.userId);
    const { planes } = await this.ajustes.planes();
    if (!planes[planVigente(p.plan, p.planVence, hoy())].cupones) throw new BadRequestException('Tu plan no incluye cupones');
    if ((await this.cupones.countBy({ proveedorId: id, estado: 'pendiente' })) >= 5) throw new ConflictException('Tienes 5 cupones en revisión');
    await this.cupones.save(this.cupones.create({ ...dto, venceEl: dto.venceEl ?? null, proveedorId: id, negocio: p.razonSocialONombre }));
  }

  // El negocio valida en el mostrador; el código queda usado para siempre.
  @Post('mi-negocio/:id/validar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('proveedor')
  async validar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CodigoValeDto, @Req() req: Peticion) {
    await this.propio(id, req.user.userId);
    const vale = await this.vales.findOneBy({ codigo: dto.codigo.toUpperCase() });
    const cupon = vale && (await this.cupones.findOneBy({ id: vale.cuponId, proveedorId: id }));
    if (!vale || !cupon) throw new NotFoundException('Ese código no es de tu negocio');
    if (cupon.venceEl && cupon.venceEl < hoy()) throw new ConflictException('El cupón venció');
    const r = await this.vales.update({ id: vale.id, estado: 'emitido' }, { estado: 'usado' });
    if (!r.affected) throw new ConflictException('Ese código ya se usó');
    return { titulo: cupon.titulo };
  }

  @Get('admin/puntos')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async panel() {
    const [cupones, lugares, vales, jugadores] = await Promise.all([
      this.cupones.find({ order: { creadoEn: 'DESC' } }),
      this.lugares.find({ order: { creadoEn: 'DESC' } }),
      this.vales.find({ order: { creadoEn: 'DESC' }, take: 100 }),
      this.usuarios.countBy({ rol: 'local' }),
    ]);
    return {
      cupones: await this.conUsados(cupones),
      lugares,
      vales: vales.map((v) => ({ id: v.id, codigo: v.codigo, estado: v.estado, titulo: cupones.find((c) => c.id === v.cuponId)?.titulo ?? '' })),
      jugadores,
    };
  }

  @Post('admin/cupones')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async crear(@Body() dto: CuponDto) {
    await this.cupones.save(this.cupones.create({ ...dto, venceEl: dto.venceEl ?? null, proveedorId: null, estado: 'activo' }));
  }

  @Patch('admin/cupones/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async publicar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: PublicarCuponDto) {
    await this.cupones.update(id, dto);
  }

  // Para cupones que no son de un negocio con cuenta.
  @Patch('admin/vales/:id/usado')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async usado(@Param('id', ParseUUIDPipe) id: string) {
    await this.vales.update({ id, estado: 'emitido' }, { estado: 'usado' });
  }

  @Post('admin/lugares')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async crearLugar(@Body() dto: LugarDto) {
    await this.lugares.save(this.lugares.create({ ...dto, codigo: randomBytes(8).toString('hex') }));
  }

  // Se desactiva en vez de borrar: los sellos ya ganados se conservan.
  @Delete('admin/lugares/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async quitarLugar(@Param('id', ParseUUIDPipe) id: string) {
    await this.lugares.update(id, { activo: false });
  }

  // Audiencia de campañas: solo quien aceptó publicidad (su última respuesta).
  @Get('admin/campanas')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async audiencia() {
    const [personas, permisos, saldos] = await Promise.all([
      this.usuarios.findBy({ rol: 'local' }),
      this.consentimientos.find({ where: { tipoDocumento: 'marketing_comercial' }, order: { creadoEn: 'ASC' } }),
      this.movimientos.createQueryBuilder('p').select('p.usuarioId', 'id').addSelect('SUM(p.puntos)::int', 'saldo').addSelect('MAX(p.creadoEn)', 'ultimo').groupBy('p.usuarioId').getRawMany<{ id: string; saldo: number; ultimo: Date }>(),
    ]);
    const acepta = new Map(permisos.map((c) => [c.usuarioId, c.aceptado]));
    const datos = new Map(saldos.map((s) => [s.id, s]));
    return personas
      .filter((u) => acepta.get(u.id) && u.telefonoWhatsapp)
      .map((u) => ({ nombre: u.nombre ?? '', whatsapp: u.telefonoWhatsapp!, distrito: u.distritoResidenciaSlug ?? '', puntos: datos.get(u.id)?.saldo ?? 0, ultima_actividad: datos.get(u.id)?.ultimo?.toISOString().slice(0, 10) ?? '' }));
  }
}
