import { Body, Controller, Get, Ip, Post, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ConsentimientosService } from './consentimientos.service.js';
import { RegistrarConsentimientoDto } from './dto/registrar-consentimiento.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

@ApiTags('consentimientos')
@Controller('consentimientos')
export class ConsentimientosController {
  constructor(private readonly consentimientos: ConsentimientosService) {}

  @Post()
  registrar(@Body() dto: RegistrarConsentimientoDto, @Ip() ip: string) {
    return this.consentimientos.registrar({ ...dto, ip });
  }

  @Post('arco')
  solicitarArco(@Body() body: { usuarioId: string; tipo: 'acceso' | 'rectificacion' | 'cancelacion' | 'oposicion' }) {
    return this.consentimientos.solicitarArco(body.usuarioId, body.tipo);
  }

  @Get('arco/pendientes')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  listarPendientes() {
    return this.consentimientos.listarSolicitudesPendientes();
  }
}
