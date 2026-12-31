import { BadRequestException, Body, ConflictException, Controller, Delete, Get, HttpException, Ip, NotFoundException, OnModuleInit, Param, ParseUUIDPipe, Patch, Post, Req, UploadedFiles, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Transform } from 'class-transformer';
import { Equals, IsInt, IsOptional, IsString, IsUrl, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';
import { randomBytes, randomUUID } from 'node:crypto';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { ConsentimientosService } from '../consentimientos/consentimientos.service.js';
import { borrarArchivo, guardarFoto } from '../cuentas/fotos.js';
import { AjustesService } from '../ajustes/ajustes.service.js';
import { hoy } from '../common/util.js';
import { PuntosService } from '../puntos/puntos.service.js';
import { CanjeEntity, PreguntaEntity, PremioEntity } from './juegos.entity.js';
import { PREGUNTAS_INICIALES } from './preguntas-iniciales.js';

export const POR_PARTIDA = 5;
const DURACION = 30 * 60_000;

class ResponderDto {
  @IsInt() @Min(0) @Max(POR_PARTIDA - 1)
  numero!: number;

  @IsInt() @Min(0) @Max(3)
  opcion!: number;
}

class ReclamarDto {
  @Matches(/^9\d{8}$/, { message: 'Escribe un WhatsApp de 9 dígitos que empiece en 9' })
  whatsapp!: string;

  @IsString()
  premioId!: string;

  @Equals(true, { message: 'Debes autorizar el uso de tu número' })
  aceptaContacto!: boolean;
}

// Llega como formulario con archivo: todo viene en texto.
class PreguntaDto {
  @IsString() @MinLength(5) @MaxLength(200)
  enunciado!: string;

  @IsString() @MinLength(1) @MaxLength(80)
  opcion0!: string;

  @IsString() @MinLength(1) @MaxLength(80)
  opcion1!: string;

  @IsOptional() @IsString() @MaxLength(80)
  opcion2?: string;

  @Transform(({ value }) => Number(value)) @IsInt() @Min(0) @Max(2)
  correcta!: number;

  @IsOptional() @IsString() @MaxLength(100)
  credito?: string;

  @IsOptional() @Transform(({ value }) => value || undefined) @IsUrl({ protocols: ['https'], require_protocol: true }) @MaxLength(200)
  video?: string;
}

class PremioDto {
  @IsString() @MinLength(3) @MaxLength(100)
  titulo!: string;

  @IsString() @MinLength(2) @MaxLength(100)
  negocio!: string;

  @IsString() @MinLength(5) @MaxLength(400)
  condiciones!: string;

  @IsInt() @Min(1) @Max(10_000)
  cantidad!: number;

  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/)
  venceEl?: string;
}

interface Partida {
  preguntas: { opciones: string[]; correcta: number }[];
  respondidas: Set<number>;
  aciertos: number;
  creada: number;
  reclamado: boolean;
  conPuntos: boolean;
}

@ApiTags('juegos')
@Controller()
export class JuegosController implements OnModuleInit {
  // Partidas en memoria: la respuesta correcta nunca viaja antes de contestar.
  private readonly partidas = new Map<string, Partida>();
  private readonly inicios = new Map<string, number[]>();

  constructor(
    @InjectRepository(PreguntaEntity) private readonly preguntas: Repository<PreguntaEntity>,
    @InjectRepository(PremioEntity) private readonly premios: Repository<PremioEntity>,
    @InjectRepository(CanjeEntity) private readonly canjes: Repository<CanjeEntity>,
    private readonly consentimientos: ConsentimientosService,
    private readonly puntos: PuntosService,
    private readonly ajustes: AjustesService,
  ) {}

  async onModuleInit() {
    if ((await this.preguntas.count()) === 0) await this.preguntas.save(PREGUNTAS_INICIALES.map((p) => this.preguntas.create(p)));
  }

  private async disponibles() {
    const activos = await this.premios.find({ where: { activo: true }, order: { creadoEn: 'ASC' } });
    const fecha = hoy();
    const lista = await Promise.all(
      activos
        .filter((p) => !p.venceEl || p.venceEl >= fecha)
        .map(async (p) => ({ ...p, quedan: p.cantidad - (await this.canjes.countBy({ premioId: p.id })) })),
    );
    return lista.filter((p) => p.quedan > 0);
  }

  @Get('trivia/premios')
  async premiosVigentes() {
    return (await this.disponibles()).map(({ id, titulo, negocio, condiciones, venceEl, quedan }) => ({ id, titulo, negocio, condiciones, venceEl, quedan }));
  }

  @Post('trivia/partidas')
  async empezar(@Ip() ip: string) {
    const ahora = Date.now();
    const recientes = (this.inicios.get(ip) ?? []).filter((t) => ahora - t < 3_600_000);
    if (recientes.length >= 30) throw new HttpException('Demasiadas partidas; intenta más tarde', 429);
    this.inicios.set(ip, [...recientes, ahora]);
    for (const [clave, p] of this.partidas) if (ahora - p.creada > DURACION || this.partidas.size > 5000) this.partidas.delete(clave);

    const todas = await this.preguntas.findBy({ activa: true });
    // Primero las que tienen foto o video, en orden al azar.
    const elegidas = todas
      .map((p) => ({ p, orden: Math.random() + (p.imagen || p.video || p.fotos ? 0 : 0.6) }))
      .sort((a, b) => a.orden - b.orden)
      .slice(0, POR_PARTIDA)
      .map(({ p }) => p);
    const id = randomUUID();
    this.partidas.set(id, { preguntas: elegidas, respondidas: new Set(), aciertos: 0, creada: ahora, reclamado: false, conPuntos: false });
    return { id, preguntas: elegidas.map(({ enunciado, opciones, fotos, imagen, credito, video }) => ({ enunciado, opciones, fotos, imagen, credito, video })) };
  }

  private partida(id: string) {
    const p = this.partidas.get(id);
    if (!p || Date.now() - p.creada > DURACION) throw new NotFoundException('La partida venció; empieza otra');
    return p;
  }

  @Post('trivia/partidas/:id/responder')
  responder(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ResponderDto) {
    const p = this.partida(id);
    const pregunta = p.preguntas[dto.numero];
    if (!pregunta) throw new BadRequestException('Pregunta no válida');
    if (p.respondidas.has(dto.numero)) throw new ConflictException('Ya respondiste esa pregunta');
    p.respondidas.add(dto.numero);
    if (dto.opcion === pregunta.correcta) p.aciertos++;
    return { correcta: pregunta.correcta };
  }

  // Puntos para quien tiene cuenta: una vez por partida y con tope diario.
  @Post('trivia/partidas/:id/puntos')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('local')
  async sumarPuntos(@Param('id', ParseUUIDPipe) id: string, @Req() req: { user: { userId: string } }) {
    const p = this.partida(id);
    if (p.respondidas.size < p.preguntas.length) throw new BadRequestException('Termina la partida primero');
    if (p.conPuntos) throw new ConflictException('Esta partida ya sumó puntos');
    p.conPuntos = true;
    const usuarioId = req.user.userId;
    const reglas = await this.ajustes.puntos();
    const ganados = p.aciertos * reglas.porAcierto + (p.aciertos === p.preguntas.length ? reglas.bonoPerfecta : 0);
    const fecha = hoy();
    try {
      return await this.puntos.conCuenta(usuarioId, async (m) => {
        if ((await this.puntos.usos(usuarioId, 'trivia', fecha, m)) >= reglas.triviasDia) return { ganados: 0, saldo: await this.puntos.saldo(usuarioId, m) };
        await this.puntos.anotar(m, { usuarioId, puntos: ganados, motivo: 'trivia', referencia: `${fecha}:${id}`, detalle: `Trivia: ${p.aciertos} de ${p.preguntas.length}` });
        return { ganados, saldo: await this.puntos.saldo(usuarioId, m) };
      });
    } catch (error) {
      p.conPuntos = false;
      throw error;
    }
  }

  // Premio solo con la partida perfecta: un cupón por WhatsApp y premio.
  @Post('trivia/partidas/:id/premio')
  async reclamar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ReclamarDto, @Ip() ip: string) {
    const p = this.partida(id);
    if (p.aciertos < p.preguntas.length || p.preguntas.length < POR_PARTIDA) throw new BadRequestException('Necesitas acertar todas');
    if (p.reclamado) throw new ConflictException('Esta partida ya entregó su premio');
    p.reclamado = true;
    try {
      const codigo = randomBytes(4).toString('hex').toUpperCase();
      // El premio se bloquea para no entregar más de la cantidad ofrecida.
      await this.premios.manager.transaction(async (m) => {
        const premio = await m.findOne(PremioEntity, { where: { id: dto.premioId, activo: true }, lock: { mode: 'pessimistic_write' } });
        if (!premio || (premio.venceEl && premio.venceEl < hoy()) || (await m.countBy(CanjeEntity, { premioId: premio.id })) >= premio.cantidad) {
          throw new ConflictException('Ese premio ya se agotó');
        }
        if (await m.existsBy(CanjeEntity, { premioId: premio.id, whatsapp: dto.whatsapp })) throw new ConflictException('Ese número ya ganó este premio');
        await m.save(m.create(CanjeEntity, { premioId: premio.id, whatsapp: dto.whatsapp, codigo }));
      });
      await this.consentimientos.registrar({ usuarioId: `premio:${codigo}`, tipoDocumento: 'politica_de_privacidad', aceptado: true, ip });
      return { codigo };
    } catch (error) {
      p.reclamado = false;
      if (/uuid/i.test((error as Error).message)) throw new BadRequestException('Premio no válido');
      throw error;
    }
  }

  @Get('admin/juegos')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async panel() {
    const [preguntas, premios, canjes] = await Promise.all([
      this.preguntas.find({ order: { creadoEn: 'DESC' } }),
      this.premios.find({ order: { creadoEn: 'DESC' } }),
      this.canjes.find({ order: { creadoEn: 'DESC' }, take: 200 }),
    ]);
    return { preguntas, premios, canjes };
  }

  @Post('admin/preguntas')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador', 'editor')
  @UseInterceptors(FileFieldsInterceptor(['foto', 'foto0', 'foto1', 'foto2'].map((name) => ({ name, maxCount: 1 })), { limits: { fileSize: 5 * 1024 * 1024, files: 4 } }))
  async crearPregunta(@Body() dto: PreguntaDto, @UploadedFiles() archivos: Partial<Record<string, { buffer: Buffer }[]>> = {}) {
    const opciones = [dto.opcion0, dto.opcion1, dto.opcion2].filter((o): o is string => !!o);
    if (dto.correcta >= opciones.length) throw new BadRequestException('La respuesta correcta no existe');
    const porOpcion = opciones.map((_, n) => archivos[`foto${n}`]?.[0]);
    if (porOpcion.some(Boolean) && !porOpcion.every(Boolean)) throw new BadRequestException('Pon foto a todas las opciones o a ninguna');
    const guardadas: string[] = [];
    const guardar = async (f: { buffer: Buffer }) => {
      const nombre = await guardarFoto(f.buffer);
      guardadas.push(nombre);
      return nombre;
    };
    try {
      const imagen = archivos.foto?.[0] ? await guardar(archivos.foto[0]) : null;
      const fotos = porOpcion[0] ? await Promise.all(porOpcion.map((f) => guardar(f!))) : null;
      await this.preguntas.save(this.preguntas.create({ enunciado: dto.enunciado, opciones, correcta: dto.correcta, fotos, imagen, credito: dto.credito || null, video: dto.video ?? null }));
    } catch (error) {
      await Promise.all(guardadas.map(borrarArchivo));
      throw error;
    }
  }

  @Delete('admin/preguntas/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador', 'editor')
  async borrarPregunta(@Param('id', ParseUUIDPipe) id: string) {
    const p = await this.preguntas.findOneBy({ id });
    await Promise.all([p?.imagen, ...(p?.fotos ?? [])].map((f) => f && borrarArchivo(f)));
    await this.preguntas.delete(id);
  }

  @Post('admin/premios')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async crearPremio(@Body() dto: PremioDto) {
    await this.premios.save(this.premios.create(dto));
  }

  // Los premios no se borran: sus cupones ya entregados siguen valiendo como registro.
  @Patch('admin/premios/:id/alternar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async alternar(@Param('id', ParseUUIDPipe) id: string) {
    const p = await this.premios.findOneByOrFail({ id });
    await this.premios.update(id, { activo: !p.activo });
  }

  @Patch('admin/canjes/:id/entregado')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async entregado(@Param('id', ParseUUIDPipe) id: string) {
    await this.canjes.update(id, { entregado: true });
  }
}
