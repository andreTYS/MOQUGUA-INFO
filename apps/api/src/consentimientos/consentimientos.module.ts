import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConsentimientoEntity } from './consentimiento.entity.js';
import { SolicitudArcoEntity } from './solicitud-arco.entity.js';
import { ConsentimientosService } from './consentimientos.service.js';
import { ConsentimientosController } from './consentimientos.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([ConsentimientoEntity, SolicitudArcoEntity])],
  providers: [ConsentimientosService],
  controllers: [ConsentimientosController],
  exports: [ConsentimientosService],
})
export class ConsentimientosModule {}
