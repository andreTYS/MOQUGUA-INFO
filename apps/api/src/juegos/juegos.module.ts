import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConsentimientosModule } from '../consentimientos/consentimientos.module.js';
import { CanjeEntity, PreguntaEntity, PremioEntity } from './juegos.entity.js';
import { JuegosController } from './juegos.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([PreguntaEntity, PremioEntity, CanjeEntity]), ConsentimientosModule],
  controllers: [JuegosController],
})
export class JuegosModule {}
