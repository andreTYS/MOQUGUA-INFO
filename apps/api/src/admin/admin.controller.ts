import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { AdminService } from './admin.service.js';
import { ActualizarProveedorDto, ArticuloDto, ContactoDto, ModerarResenaDto } from './admin.dto.js';

// Panel Administrativo (PRD secc. 4.8). Cada ruta declara quién puede usarla.
@ApiTags('admin')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('resumen')
  @Roles('super_admin', 'operador', 'editor')
  resumen() {
    return this.admin.resumen();
  }

  @Get('proveedores')
  @Roles('super_admin', 'operador')
  proveedores(@Query('estado') estado?: string) {
    const validos = ['pendiente', 'aprobado', 'rechazado', 'suspendido'] as const;
    return this.admin.listarProveedores(validos.find((v) => v === estado) ?? 'pendiente');
  }

  @Patch('proveedores/:id')
  @Roles('super_admin', 'operador')
  actualizarProveedor(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ActualizarProveedorDto) {
    return this.admin.actualizarProveedor(id, dto);
  }

  @Get('resenas')
  @Roles('super_admin', 'operador')
  resenas() {
    return this.admin.listarResenas();
  }

  @Patch('resenas/:id')
  @Roles('super_admin', 'operador')
  moderarResena(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ModerarResenaDto) {
    return this.admin.moderarResena(id, dto.estado);
  }

  @Get('articulos')
  @Roles('super_admin', 'editor')
  articulos() {
    return this.admin.listarArticulos();
  }

  @Get('articulos/:id')
  @Roles('super_admin', 'editor')
  articulo(@Param('id', ParseUUIDPipe) id: string) {
    return this.admin.articulo(id);
  }

  @Post('articulos')
  @Roles('super_admin', 'editor')
  crearArticulo(@Body() dto: ArticuloDto) {
    return this.admin.crearArticulo(dto);
  }

  @Put('articulos/:id')
  @Roles('super_admin', 'editor')
  actualizarArticulo(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ArticuloDto) {
    return this.admin.actualizarArticulo(id, dto);
  }

  @Get('emergencias')
  @Roles('super_admin', 'operador', 'editor')
  contactos() {
    return this.admin.listarContactos();
  }

  @Post('emergencias')
  @Roles('super_admin', 'operador')
  crearContacto(@Body() dto: ContactoDto) {
    return this.admin.crearContacto(dto);
  }

  @Delete('emergencias/:id')
  @Roles('super_admin', 'operador')
  borrarContacto(@Param('id', ParseUUIDPipe) id: string) {
    return this.admin.borrarContacto(id);
  }
}
