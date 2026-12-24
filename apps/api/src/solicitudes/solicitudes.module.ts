import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConsentimientosModule } from '../consentimientos/consentimientos.module.js';
import { ProveedorEntity } from '../proveedores/proveedor.entity.js';
import { SolicitudEntity } from './solicitud.entity.js';
import { SolicitudesController } from './solicitudes.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([SolicitudEntity, ProveedorEntity]), ConsentimientosModule],
  controllers: [SolicitudesController],
})
export class SolicitudesModule {}
