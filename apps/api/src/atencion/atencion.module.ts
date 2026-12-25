import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SolicitudArcoEntity } from '../consentimientos/solicitud-arco.entity.js';
import { ProveedorEntity } from '../proveedores/proveedor.entity.js';
import { AtencionController } from './atencion.controller.js';
import { ReporteEntity } from './reporte.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([ReporteEntity, SolicitudArcoEntity, ProveedorEntity])],
  controllers: [AtencionController],
})
export class AtencionModule {}
