import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AjustesModule } from '../ajustes/ajustes.module.js';
import { ProveedorEntity } from '../proveedores/proveedor.entity.js';
import { CobroEntity, EstadisticaDiaEntity, ReservaEntity } from './planes.entity.js';
import { PlanesController } from './planes.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([ProveedorEntity, CobroEntity, ReservaEntity, EstadisticaDiaEntity]), AjustesModule],
  controllers: [PlanesController],
})
export class PlanesModule {}
