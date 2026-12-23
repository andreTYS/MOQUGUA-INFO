import { ResenaEntity } from './resena.entity.js';
import { ResenasController } from './resenas.controller.js';
import { ConsentimientosModule } from '../consentimientos/consentimientos.module.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProveedorEntity } from './proveedor.entity.js';
import { ProveedoresService } from './proveedores.service.js';
import { ProveedoresController } from './proveedores.controller.js';

@Module({
  imports: [ConsentimientosModule, TypeOrmModule.forFeature([ProveedorEntity, ResenaEntity])],
  providers: [ProveedoresService],
  controllers: [ProveedoresController, ResenasController],
  exports: [ProveedoresService],
})
export class ProveedoresModule {}
