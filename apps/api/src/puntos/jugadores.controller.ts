import { BadRequestException, Body, ConflictException, Controller, Get, Ip, NotFoundException, Param, ParseUUIDPipe, Patch, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiTags } from '@nestjs/swagger';
import * as bcrypt from 'bcryptjs';
import { Equals, IsBoolean, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { randomBytes, randomInt, randomUUID } from 'node:crypto';
import { In, Repository } from 'typeorm';
import type { PremioAzar } from '@moqugua/shared';
import { AjustesService } from '../ajustes/ajustes.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { hoy, limitador } from '../common/util.js';
import { ConsentimientosService } from '../consentimientos/consentimientos.service.js';
import { UsuarioEntity } from '../usuarios/usuario.entity.js';
import { CuponEntity, LugarQrEntity, MovimientoEntity, ValeEntity } from './puntos.entity.js';
import { PuntosService } from './puntos.service.js';

type Peticion = { user: { userId: string } };

class RegistroDto {
  @IsString() @MinLength(2) @MaxLength(60) nombre!: string;
  @Matches(/^9\d{8}$/, { message: 'Escribe un WhatsApp de 9 dígitos que empiece en 9' }) whatsapp!: string;
  @IsString() @MinLength(6, { message: 'La clave necesita 6 caracteres o más' }) @MaxLength(72) clave!: string;
  @Equals(true, { message: 'Debes aceptar las condiciones' }) acepta!: boolean;
  @IsOptional() @IsBoolean() marketing?: boolean;
  @IsOptional() @IsString() @MaxLength(60) distritoSlug?: string;
}

class IngresoDto {
  @IsString() whatsapp!: string;
  @IsString() @MaxLength(72) clave!: string;
}

class CheckinDto {
  @IsString() @MaxLength(40) codigo!: string;
}

class MarketingDto {
  @IsBoolean() acepta!: boolean;
}

// Sorteo por pesos: se decide en el servidor.
export function sortear(premios: PremioAzar[], azar = randomInt(premios.reduce((t, p) => t + p.peso, 0))) {
  let resto = azar;
  return premios.findIndex((p) => (resto -= p.peso) < 0);
}

@ApiTags('puntos')
@Controller()
export class JugadoresController {
  private readonly frenoRegistro = limitador(3, 86_400_000);
  private readonly frenoIngreso = limitador(8, 900_000);

  constructor(
    @InjectRepository(UsuarioEntity) private readonly usuarios: Repository<UsuarioEntity>,
    @InjectRepository(MovimientoEntity) private readonly movimientos: Repository<MovimientoEntity>,
    @InjectRepository(CuponEntity) private readonly cupones: Repository<CuponEntity>,
    @InjectRepository(ValeEntity) private readonly vales: Repository<ValeEntity>,
    @InjectRepository(LugarQrEntity) private readonly lugares: Repository<LugarQrEntity>,
    private readonly puntos: PuntosService,
    private readonly ajustes: AjustesService,
    private readonly consentimientos: ConsentimientosService,
    private readonly jwt: JwtService,
  ) {}

  private async sesion(u: UsuarioEntity) {
    return { token: await this.jwt.signAsync({ sub: u.id, rol: u.rol }), nombre: u.nombre };
  }

  @Post('jugadores/registro')
  async registrar(@Body() dto: RegistroDto, @Ip() ip: string) {
    this.frenoRegistro(ip);
    if (await this.usuarios.existsBy({ telefonoWhatsapp: dto.whatsapp })) throw new ConflictException('Ese número ya tiene cuenta');
    const u = await this.usuarios.save(this.usuarios.create({ nombre: dto.nombre.trim(), telefonoWhatsapp: dto.whatsapp, passwordHash: await bcrypt.hash(dto.clave, 10), rol: 'local', distritoResidenciaSlug: dto.distritoSlug }));
    for (const tipoDocumento of ['terminos_y_condiciones', 'politica_de_privacidad'] as const) {
      await this.consentimientos.registrar({ usuarioId: u.id, tipoDocumento, aceptado: true, ip });
    }
    await this.consentimientos.registrar({ usuarioId: u.id, tipoDocumento: 'marketing_comercial', canal: 'whatsapp', aceptado: dto.marketing === true, ip });
    const { registro } = await this.ajustes.puntos();
    await this.puntos.conCuenta(u.id, (m) => this.puntos.anotar(m, { usuarioId: u.id, puntos: registro, motivo: 'registro', referencia: 'alta', detalle: 'Bienvenida' }));
    return this.sesion(u);
  }

  @Post('jugadores/ingresar')
  async ingresar(@Body() dto: IngresoDto) {
    this.frenoIngreso(dto.whatsapp);
    const u = await this.usuarios.createQueryBuilder('u').addSelect('u.passwordHash').where('u.telefonoWhatsapp = :w AND u.rol = :rol', { w: dto.whatsapp, rol: 'local' }).getOne();
    if (!u?.passwordHash || !(await bcrypt.compare(dto.clave, u.passwordHash))) throw new UnauthorizedException('Número o clave incorrectos');
    return this.sesion(u);
  }

  // Lo que se ve sin cuenta: cupones, premios de los juegos y ranking del mes.
  @Get('puntos')
  async publico() {
    const reglas = await this.ajustes.puntos();
    const cupones = await this.cupones.find({ where: { estado: 'activo' }, order: { costo: 'ASC' } });
    const usados = await this.contarVales(cupones.map((c) => c.id));
    const fecha = hoy();
    const ranking = await this.movimientos
      .createQueryBuilder('p')
      .innerJoin(UsuarioEntity, 'u', 'u.id = p.usuarioId')
      .select("split_part(u.nombre, ' ', 1)", 'nombre')
      .addSelect('SUM(p.puntos)::int', 'puntos')
      // Solo lo ganado este mes (hora de Perú); gastar no baja el puesto.
      .where(`p.puntos > 0 AND p.creadoEn >= date_trunc('month', now() AT TIME ZONE 'America/Lima') + interval '5 hours'`)
      .groupBy('u.id')
      .orderBy('puntos', 'DESC')
      .limit(10)
      .getRawMany<{ nombre: string; puntos: number }>();
    return {
      reglas,
      ranking,
      cupones: cupones
        .filter((c) => !c.venceEl || c.venceEl >= fecha)
        .map(({ id, titulo, negocio, descripcion, costo, venceEl, stock, proveedorId }) => ({ id, titulo, negocio, descripcion, costo, venceEl, proveedorId, quedan: stock - (usados.get(id) ?? 0) }))
        .filter((c) => c.quedan > 0),
    };
  }

  private async contarVales(ids: string[]) {
    if (!ids.length) return new Map<string, number>();
    const filas = await this.vales.createQueryBuilder('v').select('v.cuponId', 'id').addSelect('COUNT(*)::int', 'n').where({ cuponId: In(ids) }).groupBy('v.cuponId').getRawMany<{ id: string; n: number }>();
    return new Map(filas.map((f) => [f.id, f.n]));
  }

  @Get('jugadores/yo')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('local')
  async yo(@Req() req: Peticion) {
    const id = req.user.userId;
    const u = await this.usuarios.findOneBy({ id });
    if (!u) throw new UnauthorizedException();
    const fecha = hoy();
    const [saldo, movimientos, vales, trivia, ruleta, raspa, sellos, permiso] = await Promise.all([
      this.puntos.saldo(id),
      this.movimientos.find({ where: { usuarioId: id }, order: { creadoEn: 'DESC' }, take: 20 }),
      this.vales.find({ where: { usuarioId: id }, order: { creadoEn: 'DESC' } }),
      this.puntos.usos(id, 'trivia', fecha),
      this.puntos.usos(id, 'ruleta', fecha),
      this.puntos.usos(id, 'raspa', fecha),
      this.movimientos.find({ where: { usuarioId: id, motivo: 'qr' }, order: { creadoEn: 'ASC' } }),
      this.consentimientos.historialDeUsuario(id),
    ]);
    const cupones = vales.length ? await this.cupones.findBy({ id: In(vales.map((v) => v.cuponId)) }) : [];
    return {
      nombre: u.nombre,
      saldo,
      movimientos: movimientos.map(({ id, puntos, detalle, creadoEn }) => ({ id, puntos, detalle, creadoEn })),
      vales: vales.map((v) => {
        const c = cupones.find((x) => x.id === v.cuponId);
        return { codigo: v.codigo, estado: v.estado, titulo: c?.titulo ?? '', negocio: c?.negocio ?? '', venceEl: c?.venceEl ?? null };
      }),
      hoy: { trivia, ruleta, raspa },
      sellos: sellos.map((s) => s.detalle),
      marketing: permiso.find((c) => c.tipoDocumento === 'marketing_comercial')?.aceptado ?? false,
    };
  }

  // Alta o baja de publicidad en un toque (Ley 29733).
  @Patch('jugadores/marketing')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('local')
  async marketing(@Body() dto: MarketingDto, @Req() req: Peticion, @Ip() ip: string) {
    await this.consentimientos.registrar({ usuarioId: req.user.userId, tipoDocumento: 'marketing_comercial', canal: 'whatsapp', aceptado: dto.acepta, ip });
  }

  private async jugar(usuarioId: string, juego: 'ruleta' | 'raspa') {
    const r = await this.ajustes.puntos();
    const premios = juego === 'ruleta' ? r.ruleta : r.raspa;
    const maximo = juego === 'ruleta' ? r.girosDia : r.raspaDia;
    const costo = juego === 'raspa' ? r.raspaCosto : 0;
    const fecha = hoy();
    return this.puntos.conCuenta(usuarioId, async (m) => {
      const n = await this.puntos.usos(usuarioId, juego, fecha, m);
      if (n >= maximo) throw new ConflictException('Ya jugaste por hoy; vuelve mañana');
      if (costo && (await this.puntos.saldo(usuarioId, m)) < costo) throw new BadRequestException(`Necesitas ${costo} puntos`);
      const indice = sortear(premios);
      const premio = premios[indice];
      // Un solo movimiento con el neto (premio menos costo).
      await this.puntos.anotar(m, { usuarioId, puntos: premio.puntos - costo, motivo: juego, referencia: `${fecha}:${n}`, detalle: `${juego === 'ruleta' ? 'Ruleta' : 'Raspa y gana'}: ${premio.texto}` });
      return { indice, texto: premio.texto, puntos: premio.puntos, saldo: await this.puntos.saldo(usuarioId, m) };
    });
  }

  @Post('jugadores/ruleta')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('local')
  ruleta(@Req() req: Peticion) {
    return this.jugar(req.user.userId, 'ruleta');
  }

  @Post('jugadores/raspa')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('local')
  raspa(@Req() req: Peticion) {
    return this.jugar(req.user.userId, 'raspa');
  }

  @Post('jugadores/cupones/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('local')
  canjear(@Param('id', ParseUUIDPipe) id: string, @Req() req: Peticion) {
    const usuarioId = req.user.userId;
    return this.puntos.conCuenta(usuarioId, async (m) => {
      const cupon = await m.findOne(CuponEntity, { where: { id, estado: 'activo' }, lock: { mode: 'pessimistic_write' } });
      if (!cupon || (cupon.venceEl && cupon.venceEl < hoy()) || (await m.countBy(ValeEntity, { cuponId: id })) >= cupon.stock) throw new ConflictException('Ese cupón ya no está disponible');
      if (await m.existsBy(ValeEntity, { cuponId: id, usuarioId, estado: 'emitido' })) throw new ConflictException('Ya tienes ese cupón sin usar');
      if ((await this.puntos.saldo(usuarioId, m)) < cupon.costo) throw new BadRequestException('No te alcanzan los puntos');
      const codigo = randomBytes(4).toString('hex').toUpperCase();
      await m.save(m.create(ValeEntity, { cuponId: id, usuarioId, codigo }));
      await this.puntos.anotar(m, { usuarioId, puntos: -cupon.costo, motivo: 'cupon', referencia: codigo, detalle: `Cupón: ${cupon.titulo}` });
      return { codigo };
    });
  }

  @Post('jugadores/checkin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('local')
  async checkin(@Body() dto: CheckinDto, @Req() req: Peticion) {
    const lugar = await this.lugares.findOneBy({ codigo: dto.codigo, activo: true });
    if (!lugar) throw new NotFoundException('Ese código no está activo');
    const usuarioId = req.user.userId;
    await this.puntos.conCuenta(usuarioId, async (m) => {
      if (await m.existsBy(MovimientoEntity, { usuarioId, motivo: 'qr', referencia: lugar.id })) throw new ConflictException('Ya tienes el sello de este lugar');
      await this.puntos.anotar(m, { usuarioId, puntos: lugar.puntos, motivo: 'qr', referencia: lugar.id, detalle: lugar.nombre });
    });
    return { lugar: lugar.nombre, puntos: lugar.puntos, clave: randomUUID() };
  }
}
