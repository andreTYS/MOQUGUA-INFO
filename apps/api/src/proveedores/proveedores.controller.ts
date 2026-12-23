import {
  Body,
  Controller,
  Get,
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

@ApiTags('proveedores')
@Controller('proveedores')
export class ProveedoresController {
  constructor(private readonly proveedores: ProveedoresService) {}

  // Registro gratuito de proveedor (Fase 1, PRD secc. 4.3).
  @Post()
  crear(@Body() dto: CrearProveedorDto) {
    return this.proveedores.crear(dto);
  }

  // Buscador unificado y geolocalizado (PRD secc. 4.1).
  @Get()
  buscar(@Query() filtros: BuscarProveedoresDto) {
    return this.proveedores.buscar(filtros);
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

  @Get(':id')
  async verFicha(@Param('id') id: string) {
    const proveedor = await this.proveedores.buscarPorId(id);
    await this.proveedores.registrarVisita(id);
    return proveedor;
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
