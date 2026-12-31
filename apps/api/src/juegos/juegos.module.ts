import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConsentimientosModule } from '../consentimientos/consentimientos.module.js';
import { AjustesModule } from '../ajustes/ajustes.module.js';
import { PuntosModule } from '../puntos/puntos.module.js';
import { CanjeEntity, PreguntaEntity, PremioEntity } from './juegos.entity.js';
import { JuegosController } from './juegos.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([PreguntaEntity, PremioEntity, CanjeEntity]), ConsentimientosModule, AjustesModule, PuntosModule],
  controllers: [JuegosController],
})
export class JuegosModule {}
