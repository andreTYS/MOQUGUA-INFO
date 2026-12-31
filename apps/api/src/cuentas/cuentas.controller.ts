import {
  BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, ParseUUIDPipe,
  Patch, Post, Req, Res, UploadedFile, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { ProveedorEntity } from '../proveedores/proveedor.entity.js';
import { ResenaEntity } from '../proveedores/resena.entity.js';
import { planVigente } from '@moqugua/shared';
import { AjustesService } from '../ajustes/ajustes.service.js';
import { hoy } from '../common/util.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { CambiarClaveDto, DarAccesoDto, EditarNegocioDto, RespuestaDto } from './cuentas.dto.js';
import { NOMBRE_FOTO, borrarArchivo, carpetaFotos, guardarFoto } from './fotos.js';

type Peticion = { user: { userId: string } };

@ApiTags('cuentas')
@Controller()
export class CuentasController {
  constructor(
    @InjectRepository(ProveedorEntity) private readonly proveedores: Repository<ProveedorEntity>,
    private readonly usuarios: UsuariosService,
    private readonly ajustes: AjustesService,
    @InjectRepository(ResenaEntity) private readonly resenas: Repository<ResenaEntity>,
  ) {}

  @Get('fotos/:nombre')
  foto(@Param('nombre') nombre: string, @Res() res: any) {
    if (!NOMBRE_FOTO.test(nombre)) throw new NotFoundException();
    res.sendFile(join(carpetaFotos(), nombre), { maxAge: '365d', immutable: true }, (error?: Error) => {
      if (error && !res.headersSent) res.status(404).end();
    });
  }

  // Un negocio ajeno responde igual que uno inexistente.
  private async propio(id: string, usuarioId: string) {
    const negocio = await this.proveedores.findOne({ where: { id, usuarioId } });
    if (!negocio) throw new NotFoundException('Negocio no encontrado');
    return negocio;
  }

  @Get('mi-negocio')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('proveedor')
  mios(@Req() req: Peticion) {
    return this.proveedores.find({ where: { usuarioId: req.user.userId }, order: { creadoEn: 'ASC' } });
  }

  @Patch('mi-negocio/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('proveedor')
  async editar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: EditarNegocioDto, @Req() req: Peticion) {
    const negocio = await this.propio(id, req.user.userId);
    const { whatsapp, telefono, sitioWeb, redesSociales, ...campos } = dto;
    Object.assign(negocio, campos);
    if (whatsapp !== undefined || telefono !== undefined) {
      negocio.contacto = { ...negocio.contacto, whatsapp: whatsapp || undefined, telefono: telefono || undefined };
    }
    if (sitioWeb !== undefined) negocio.contacto = { ...negocio.contacto, sitioWeb: sitioWeb || undefined };
    if (redesSociales !== undefined) negocio.contacto = { ...negocio.contacto, redesSociales };
    await this.proveedores.save(negocio);
  }

  @Post('mi-negocio/:id/fotos')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('proveedor')
  @UseInterceptors(FileInterceptor('foto', { limits: { fileSize: 5 * 1024 * 1024, files: 1 } }))
  async subir(@Param('id', ParseUUIDPipe) id: string, @UploadedFile() archivo: { buffer: Buffer } | undefined, @Req() req: Peticion) {
    const negocio = await this.propio(id, req.user.userId);
    if (!archivo) throw new BadRequestException('Falta la foto');
    const { planes } = await this.ajustes.planes();
    const maximo = planes[planVigente(negocio.plan, negocio.planVence, hoy())].fotos;
    if (negocio.galeriaUrls.length >= maximo) throw new BadRequestException(`Tu plan permite ${maximo} fotos`);
    negocio.galeriaUrls = [...negocio.galeriaUrls, await guardarFoto(archivo.buffer)];
    await this.proveedores.save(negocio);
  }

  @Delete('mi-negocio/:id/fotos/:nombre')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('proveedor')
  async quitar(@Param('id', ParseUUIDPipe) id: string, @Param('nombre') nombre: string, @Req() req: Peticion) {
    await this.quitarFoto(await this.propio(id, req.user.userId), nombre);
  }

  @Get('mi-negocio/:id/resenas')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('proveedor')
  async misResenas(@Param('id', ParseUUIDPipe) id: string, @Req() req: Peticion) {
    await this.propio(id, req.user.userId);
    return this.resenas.find({ where: { proveedorId: id, estado: 'aprobado' }, order: { creadoEn: 'DESC' }, take: 50 });
  }

  @Patch('mi-negocio/:id/resenas/:resenaId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('proveedor')
  async responder(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('resenaId', ParseUUIDPipe) resenaId: string,
    @Body() dto: RespuestaDto,
    @Req() req: Peticion,
  ) {
    await this.propio(id, req.user.userId);
    const r = await this.resenas.update({ id: resenaId, proveedorId: id, estado: 'aprobado' }, { respuesta: dto.respuesta.trim() || null });
    if (!r.affected) throw new NotFoundException('Reseña no encontrada');
  }

  @Delete('admin/proveedores/:id/fotos/:nombre')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async moderarFoto(@Param('id', ParseUUIDPipe) id: string, @Param('nombre') nombre: string) {
    const negocio = await this.proveedores.findOne({ where: { id } });
    if (!negocio) throw new NotFoundException('Negocio no encontrado');
    await this.quitarFoto(negocio, nombre);
  }

  private async quitarFoto(negocio: ProveedorEntity, nombre: string) {
    if (!negocio.galeriaUrls.includes(nombre)) throw new NotFoundException('Foto no encontrada');
    negocio.galeriaUrls = negocio.galeriaUrls.filter((f) => f !== nombre);
    await this.proveedores.save(negocio);
    await borrarArchivo(nombre);
  }

  @Patch('mi-cuenta/clave')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('proveedor')
  async cambiarClave(@Body() dto: CambiarClaveDto, @Req() req: Peticion) {
    const usuario = await this.usuarios.findById(req.user.userId);
    if (!usuario?.correo || !(await this.usuarios.validarCredenciales(usuario.correo, dto.actual))) {
      throw new BadRequestException('La clave actual no es correcta');
    }
    await this.usuarios.cambiarClave(usuario.id, dto.nueva);
  }

  // Para negocios registrados sin cuenta (o que olvidaron su clave): el equipo
  // confirma por WhatsApp que es el dueño y le entrega una clave temporal.
  @Post('admin/proveedores/:id/acceso')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async darAcceso(@Param('id', ParseUUIDPipe) id: string, @Body() dto: DarAccesoDto) {
    const negocio = await this.proveedores.findOne({ where: { id } });
    if (!negocio) throw new NotFoundException('Negocio no encontrado');
    let usuario = await this.usuarios.findByCorreo(dto.correo);
    // Nunca se toca una cuenta del equipo desde aquí.
    if (usuario && usuario.rol !== 'proveedor') throw new BadRequestException('Ese correo no se puede usar');
    let clave: string | null = null;
    if (!usuario || negocio.usuarioId === usuario.id) {
      clave = randomBytes(6).toString('hex');
      if (usuario) await this.usuarios.cambiarClave(usuario.id, clave);
      else usuario = await this.usuarios.crear({ correo: dto.correo, password: clave, rol: 'proveedor' });
    }
    await this.proveedores.update(id, { usuarioId: usuario.id });
    return { correo: usuario.correo, clave };
  }
}
