import {
  Body,
  Controller,
  Get,
  Ip,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ProveedoresService } from './proveedores.service.js';
import { CrearProveedorDto } from './dto/crear-proveedor.dto.js';
import { BuscarProveedoresDto } from './dto/buscar-proveedores.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { ConsentimientosService } from '../consentimientos/consentimientos.service.js';
import type { ProveedorEntity } from './proveedor.entity.js';

// El RUC/DNI y la cuenta dueña son datos internos: no salen en el directorio público.
function vistaPublica({ rucODni: _ruc, usuarioId: _usuario, ...publico }: ProveedorEntity) {
  return publico;
}

@ApiTags('proveedores')
@Controller('proveedores')
export class ProveedoresController {
  constructor(
    private readonly proveedores: ProveedoresService,
    private readonly consentimientos: ConsentimientosService,
  ) {}

  // Registro gratuito de proveedor (Fase 1, PRD secc. 4.3).
  @Post()
  async crear(@Body() dto: CrearProveedorDto, @Ip() ip: string) {
    const creado = await this.proveedores.crear(dto);
    const usuarioId = `proveedor:${creado.id}`;
    await this.consentimientos.registrar({ usuarioId, tipoDocumento: 'politica_de_privacidad', aceptado: true, ip });
    await this.consentimientos.registrar({
      usuarioId,
      tipoDocumento: 'marketing_comercial',
      canal: 'whatsapp',
      aceptado: dto.aceptaMarketing === true,
      ip,
    });
    return vistaPublica(creado);
  }

  // Buscador unificado y geolocalizado (PRD secc. 4.1).
  @Get()
  async buscar(@Query() filtros: BuscarProveedoresDto) {
    const resultado = await this.proveedores.buscar(filtros);
    return { ...resultado, items: resultado.items.map(vistaPublica) };
  }

  @Get('admin/pendientes')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  listarPendientes() {
    return this.proveedores.listarPendientes();
  }

  @Patch(':id/moderar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  moderar(@Param('id') id: string, @Body('aprobar') aprobar: boolean) {
    return this.proveedores.moderar(id, aprobar);
  }

  @Get('conteo')
  conteo() {
    return this.proveedores.conteoPorSubcategoria();
  }

  @Get(':id')
  async verFicha(@Param('id') id: string) {
    const proveedor = await this.proveedores.buscarPorId(id);
    if (proveedor.estadoModeracion !== 'aprobado') throw new NotFoundException('Proveedor no encontrado');
    await this.proveedores.registrarVisita(id);
    return vistaPublica(proveedor);
  }

  // Canal de contacto trackeado (PRD secc. 4.2): registra el clic antes
  // de que el frontend redirija al enlace de WhatsApp.
  @Post(':id/clic-whatsapp')
  registrarClicWhatsapp(@Param('id') id: string) {
    return this.proveedores.registrarClicWhatsapp(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  actualizar(@Param('id') id: string, @Body() cambios: Partial<CrearProveedorDto>, @Req() req: any) {
    return this.proveedores.actualizarPropio(id, req.user.userId, cambios);
  }
}
