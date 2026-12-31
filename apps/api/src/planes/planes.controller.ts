import { BadRequestException, Body, ConflictException, Controller, Get, Ip, NotFoundException, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiTags } from '@nestjs/swagger';
import { Equals, IsIn, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { randomBytes } from 'node:crypto';
import { In, MoreThanOrEqual, Not, Repository } from 'typeorm';
import { planVigente, rucValido, type PlanProveedor } from '@moqugua/shared';
import { AjustesService } from '../ajustes/ajustes.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { hoy, limitador } from '../common/util.js';
import { ProveedorEntity } from '../proveedores/proveedor.entity.js';
import { CobroEntity, EstadisticaDiaEntity, ReservaEntity } from './planes.entity.js';

type Peticion = { user: { userId: string } };

class SolicitarPlanDto {
  @IsIn(['profesional', 'premium']) plan!: PlanProveedor;
  @IsIn([1, 3, 6, 12]) meses!: number;
  @IsIn(['yape', 'transferencia']) metodo!: string;
  @IsOptional() @IsString() @MaxLength(30) operacion?: string;
}

class DarPlanDto {
  @IsIn(['basico', 'profesional', 'premium']) plan!: PlanProveedor;
  @IsIn([1, 3, 6, 12]) meses!: number;
}

class ResolverCobroDto {
  @IsIn(['confirmado', 'rechazado']) estado!: 'confirmado' | 'rechazado';
}

class ReservaDto {
  @IsString() @MinLength(2) @MaxLength(80) nombre!: string;
  @Matches(/^9\d{8}$/, { message: 'Escribe un WhatsApp de 9 dígitos que empiece en 9' }) whatsapp!: string;
  @Matches(/^\d{4}-\d{2}-\d{2}$/) fecha!: string;
  @IsOptional() @Matches(/^([01]\d|2[0-3]):[0-5]\d$/) hora?: string;
  @IsString() @MinLength(3) @MaxLength(300) detalle!: string;
  @Equals(true, { message: 'Debes autorizar el uso de tus datos' }) acepta!: boolean;
}

class EstadoReservaDto {
  @IsIn(['confirmada', 'rechazada', 'atendida']) estado!: ReservaEntity['estado'];
}

// Suma meses sin saltarse de mes (31 de enero + 1 = 28 o 29 de febrero).
export function sumarMeses(fecha: string, meses: number) {
  const [a, m, d] = fecha.split('-').map(Number);
  const ultimo = new Date(Date.UTC(a, m - 1 + meses + 1, 0)).getUTCDate();
  return new Date(Date.UTC(a, m - 1 + meses, Math.min(d, ultimo))).toISOString().slice(0, 10);
}

const hace30 = () => new Date(Date.parse(hoy()) - 29 * 86_400_000).toISOString().slice(0, 10);

@ApiTags('planes')
@Controller()
export class PlanesController {
  private readonly frenoReservas = limitador(5, 3_600_000);

  constructor(
    @InjectRepository(ProveedorEntity) private readonly proveedores: Repository<ProveedorEntity>,
    @InjectRepository(CobroEntity) private readonly cobros: Repository<CobroEntity>,
    @InjectRepository(ReservaEntity) private readonly reservas: Repository<ReservaEntity>,
    @InjectRepository(EstadisticaDiaEntity) private readonly dias: Repository<EstadisticaDiaEntity>,
    private readonly ajustes: AjustesService,
  ) {}

  private async publicado(id: string) {
    const p = await this.proveedores.findOneBy({ id, estadoModeracion: 'aprobado' });
    if (!p) throw new NotFoundException('Negocio no encontrado');
    return p;
  }

  private async propio(id: string, usuarioId: string) {
    const p = await this.proveedores.findOneBy({ id, usuarioId });
    if (!p) throw new NotFoundException('Negocio no encontrado');
    return p;
  }

  private async reglas(p: ProveedorEntity) {
    const { planes } = await this.ajustes.planes();
    return planes[planVigente(p.plan, p.planVence, hoy())];
  }

  @Post('proveedores/:id/reservas')
  async reservar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ReservaDto, @Ip() ip: string) {
    this.frenoReservas(ip);
    const p = await this.publicado(id);
    if (!(await this.reglas(p)).reservas) throw new BadRequestException('Este negocio no recibe reservas en línea');
    if (dto.fecha < hoy()) throw new BadRequestException('La fecha ya pasó');
    const codigo = randomBytes(3).toString('hex').toUpperCase();
    const { acepta: _acepta, ...datos } = dto;
    await this.reservas.save(this.reservas.create({ ...datos, hora: dto.hora ?? null, proveedorId: id, codigo }));
    return { codigo };
  }

  @Get('mi-negocio/:id/panel')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('proveedor')
  async panelNegocio(@Param('id', ParseUUIDPipe) id: string, @Req() req: Peticion) {
    const p = await this.propio(id, req.user.userId);
    const { planes, yape, cuenta, titular } = await this.ajustes.planes();
    const plan = planVigente(p.plan, p.planVence, hoy());
    const [cobros, reservas, dias] = await Promise.all([
      this.cobros.find({ where: { proveedorId: id }, order: { creadoEn: 'DESC' }, take: 10 }),
      this.reservas.find({ where: { proveedorId: id }, order: { creadoEn: 'DESC' }, take: 50 }),
      this.dias.find({ where: { proveedorId: id, fecha: MoreThanOrEqual(hace30()) }, order: { fecha: 'ASC' } }),
    ]);
    return { plan, vence: plan === 'basico' ? null : p.planVence, reglas: planes[plan], planes, pago: { yape, cuenta, titular }, cobros, reservas, dias };
  }

  @Post('mi-negocio/:id/cobros')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('proveedor')
  async solicitar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SolicitarPlanDto, @Req() req: Peticion) {
    await this.propio(id, req.user.userId);
    const { planes } = await this.ajustes.planes();
    // El monto lo calcula el servidor, nunca llega del formulario.
    const monto = Math.round(planes[dto.plan].precioMes * dto.meses * 100) / 100;
    const operacion = dto.operacion?.trim() || null;
    if (monto > 0 && !operacion) throw new BadRequestException('Escribe el número de operación del pago');
    if (await this.cobros.existsBy({ proveedorId: id, estado: 'pendiente' })) throw new ConflictException('Ya tienes un pago en revisión');
    if (operacion && (await this.cobros.existsBy({ operacion, estado: Not('rechazado') }))) throw new ConflictException('Ese número de operación ya fue usado');
    await this.cobros.save(this.cobros.create({ proveedorId: id, plan: dto.plan, meses: dto.meses, metodo: dto.metodo, operacion, monto }));
  }

  @Patch('mi-negocio/:id/reservas/:reservaId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('proveedor')
  async estadoReserva(@Param('id', ParseUUIDPipe) id: string, @Param('reservaId', ParseUUIDPipe) reservaId: string, @Body() dto: EstadoReservaDto, @Req() req: Peticion) {
    await this.propio(id, req.user.userId);
    const r = await this.reservas.update({ id: reservaId, proveedorId: id }, { estado: dto.estado });
    if (!r.affected) throw new NotFoundException('Reserva no encontrada');
  }

  @Get('admin/cobros')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador', 'finanzas')
  async panel() {
    const cobros = await this.cobros.find({ order: { creadoEn: 'DESC' }, take: 500 });
    const negocios = await this.proveedores.find({ where: { estadoModeracion: 'aprobado' }, order: { razonSocialONombre: 'ASC' } });
    const nombres = new Map(negocios.map((p) => [p.id, p.razonSocialONombre]));
    const faltan = cobros.map((c) => c.proveedorId).filter((id) => !nombres.has(id));
    if (faltan.length) for (const p of await this.proveedores.findBy({ id: In(faltan) })) nombres.set(p.id, p.razonSocialONombre);
    const sumas = await this.dias
      .createQueryBuilder('d')
      .select('d.proveedorId', 'id')
      .addSelect('SUM(d.visitas)::int', 'visitas')
      .addSelect('SUM(d.clics)::int', 'clics')
      .where('d.fecha >= :desde', { desde: hace30() })
      .groupBy('d.proveedorId')
      .getRawMany<{ id: string; visitas: number; clics: number }>();
    const stats = new Map(sumas.map((s) => [s.id, s]));
    const fecha = hoy();
    const confirmados = cobros.filter((c) => c.estado === 'confirmado');
    return {
      cobros: cobros.map((c) => ({ ...c, negocio: nombres.get(c.proveedorId) ?? '(borrado)' })),
      ingresos: {
        total: confirmados.reduce((t, c) => t + c.monto, 0),
        mes: confirmados.filter((c) => c.actualizadoEn.toISOString().slice(0, 7) === fecha.slice(0, 7)).reduce((t, c) => t + c.monto, 0),
      },
      negocios: negocios.map((p) => ({
        id: p.id,
        nombre: p.razonSocialONombre,
        plan: planVigente(p.plan, p.planVence, fecha),
        vence: p.planVence ?? null,
        sello: p.selloVerificado,
        documento: p.rucODni ?? null,
        rucValido: p.rucODni ? rucValido(p.rucODni) : false,
        whatsapp: p.contacto?.whatsapp ?? null,
        visitas: stats.get(p.id)?.visitas ?? 0,
        clics: stats.get(p.id)?.clics ?? 0,
      })),
    };
  }

  private async activar(proveedorId: string, plan: PlanProveedor, meses: number) {
    const p = await this.proveedores.findOneBy({ id: proveedorId });
    if (!p) throw new NotFoundException('Negocio no encontrado');
    // Renovar el mismo plan suma al tiempo que queda.
    const desde = p.plan === plan && p.planVence && p.planVence > hoy() ? p.planVence : hoy();
    await this.proveedores.update(proveedorId, { plan, planVence: plan === 'basico' ? null : sumarMeses(desde, meses) });
  }

  @Patch('admin/cobros/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'finanzas')
  async resolver(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ResolverCobroDto) {
    // El cambio condicionado evita confirmar dos veces el mismo pago.
    const r = await this.cobros.update({ id, estado: 'pendiente' }, { estado: dto.estado });
    if (!r.affected) throw new ConflictException('Ese pago ya fue revisado');
    if (dto.estado === 'confirmado') {
      const c = await this.cobros.findOneByOrFail({ id });
      await this.activar(c.proveedorId, c.plan, c.meses);
    }
  }

  // Cortesía o promoción de lanzamiento, sin pago.
  @Post('admin/proveedores/:id/plan')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin')
  async dar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: DarPlanDto) {
    await this.activar(id, dto.plan, dto.meses);
    if (dto.plan !== 'basico') {
      await this.cobros.save(this.cobros.create({ proveedorId: id, plan: dto.plan, meses: dto.meses, monto: 0, metodo: 'cortesia', operacion: null, estado: 'confirmado' }));
    }
  }
}
