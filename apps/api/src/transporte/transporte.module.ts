import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LineaEntity } from './linea.entity.js';
import { TransporteController } from './transporte.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([LineaEntity])],
  controllers: [TransporteController],
})
export class TransporteModule {}
