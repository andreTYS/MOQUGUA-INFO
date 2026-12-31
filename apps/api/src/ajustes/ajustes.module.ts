import { Body, Controller, Get, Module, Put, UseGuards } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { AjusteEntity } from './ajuste.entity.js';
import { AjustePlanesDto, AjustePuntosDto } from './ajustes.dto.js';
import { AjustesService } from './ajustes.service.js';

@Controller('admin/ajustes')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('super_admin', 'operador')
export class AjustesController {
  constructor(private readonly ajustes: AjustesService) {}

  @Get()
  async todo() {
    return { planes: await this.ajustes.planes(), puntos: await this.ajustes.puntos() };
  }

  // Los precios y el número de cobro solo los cambia quien administra.
  @Put('planes')
  @Roles('super_admin')
  planes(@Body() dto: AjustePlanesDto) {
    return this.ajustes.guardar('planes', dto);
  }

  @Put('puntos')
  puntos(@Body() dto: AjustePuntosDto) {
    return this.ajustes.guardar('puntos', dto);
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([AjusteEntity])],
  providers: [AjustesService],
  controllers: [AjustesController],
  exports: [AjustesService],
})
export class AjustesModule {}
