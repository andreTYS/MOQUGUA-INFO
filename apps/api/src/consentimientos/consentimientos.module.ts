import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConsentimientoEntity } from './consentimiento.entity.js';
import { ConsentimientosService } from './consentimientos.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([ConsentimientoEntity])],
  providers: [ConsentimientosService],
  exports: [ConsentimientosService],
})
export class ConsentimientosModule {}
