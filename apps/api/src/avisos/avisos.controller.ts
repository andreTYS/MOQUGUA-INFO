import { Body, Controller, Delete, Get, NotFoundException, Param, ParseUUIDPipe, Post, Req, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDefined, IsString, Matches, MaxLength, ValidateNested } from 'class-validator';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { ProveedorEntity } from '../proveedores/proveedor.entity.js';
import { SolicitudEntity } from '../solicitudes/solicitud.entity.js';
import { AvisosService } from './avisos.service.js';

class ClavesDto {
  @IsString() @Matches(/^[\w-]{80,100}=*$/) p256dh!: string;
  @IsString() @Matches(/^[\w-]{16,32}=*$/) auth!: string;
}

export class SuscripcionDto {
  @IsString() @MaxLength(600) endpoint!: string;
  @IsDefined() @ValidateNested() @Type(() => ClavesDto) keys!: ClavesDto;
}

export class BajaDto {
  @IsString() @MaxLength(600) endpoint!: string;
}

type Peticion = { user: { userId: string } };

@ApiTags('avisos')
@Controller()
export class AvisosController {
  constructor(
    private readonly avisos: AvisosService,
    @InjectRepository(ProveedorEntity) private readonly proveedores: Repository<ProveedorEntity>,
    @InjectRepository(SolicitudEntity) private readonly solicitudes: Repository<SolicitudEntity>,
  ) {}

  @Get('avisos/clave')
  clave() {
    return this.avisos.clavePublica();
  }

  // El cliente se identifica con el enlace privado de su pedido.
  private async pedido(token: string) {
    const s = /^[0-9a-f]{32}$/.test(token) ? await this.solicitudes.findOneBy({ token }) : null;
    if (!s) throw new NotFoundException('No encontramos ese pedido');
    return `pedido:${s.id}`;
  }

  @Post('pedidos/:token/avisos')
  async delPedido(@Param('token') token: string, @Body() dto: SuscripcionDto) {
    await this.avisos.suscribir(await this.pedido(token), dto.endpoint, dto.keys.p256dh, dto.keys.auth);
  }

  @Delete('pedidos/:token/avisos')
  async bajaPedido(@Param('token') token: string, @Body() dto: BajaDto) {
    await this.avisos.baja(await this.pedido(token), dto.endpoint);
  }

  private async ficha(id: string, usuarioId: string) {
    if (!(await this.proveedores.existsBy({ id, usuarioId }))) throw new NotFoundException();
    return `proveedor:${id}:${usuarioId}`;
  }

  @Post('mi-negocio/:id/avisos')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('proveedor')
  async delProveedor(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SuscripcionDto, @Req() req: Peticion) {
    await this.avisos.suscribir(await this.ficha(id, req.user.userId), dto.endpoint, dto.keys.p256dh, dto.keys.auth);
  }

  @Delete('mi-negocio/:id/avisos')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('proveedor')
  async bajaProveedor(@Param('id', ParseUUIDPipe) id: string, @Body() dto: BajaDto, @Req() req: Peticion) {
    await this.avisos.baja(await this.ficha(id, req.user.userId), dto.endpoint);
  }
}
