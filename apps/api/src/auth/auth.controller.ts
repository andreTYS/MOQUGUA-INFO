import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { ClaveEquipoDto, CodigoDto, LoginDto } from './dto/login.dto.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { RolesGuard } from './roles.guard.js';
import { Roles } from './roles.decorator.js';

type Peticion = { user: { userId: string } };

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto.correo, dto.password, dto.codigo);
  }

  @Post('clave')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador', 'editor', 'finanzas')
  clave(@Body() dto: ClaveEquipoDto, @Req() req: Peticion) {
    return this.auth.cambiarClave(req.user.userId, dto.actual, dto.nueva);
  }

  @Get('2fa')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador', 'editor', 'finanzas')
  estado(@Req() req: Peticion) {
    return this.auth.estado2fa(req.user.userId);
  }

  @Post('2fa/iniciar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador', 'editor', 'finanzas')
  iniciar(@Req() req: Peticion) {
    return this.auth.iniciar2fa(req.user.userId);
  }

  @Post('2fa/activar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador', 'editor', 'finanzas')
  activar(@Body() dto: CodigoDto, @Req() req: Peticion) {
    return this.auth.cambiar2fa(req.user.userId, dto.codigo, true);
  }

  @Post('2fa/desactivar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador', 'editor', 'finanzas')
  desactivar(@Body() dto: CodigoDto, @Req() req: Peticion) {
    return this.auth.cambiar2fa(req.user.userId, dto.codigo, false);
  }
}
