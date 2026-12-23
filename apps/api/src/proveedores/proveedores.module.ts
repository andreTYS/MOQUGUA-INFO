import { ConsentimientosModule } from '../consentimientos/consentimientos.module.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProveedorEntity } from './proveedor.entity.js';
import { ProveedoresService } from './proveedores.service.js';
import { ProveedoresController } from './proveedores.controller.js';

@Module({
  imports: [ConsentimientosModule, TypeOrmModule.forFeature([ProveedorEntity])],
  providers: [ProveedoresService],
  controllers: [ProveedoresController],
  exports: [ProveedoresService],
})
export class ProveedoresModule {}
