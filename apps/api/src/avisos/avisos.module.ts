import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AjusteEntity } from '../ajustes/ajuste.entity.js';
import { ProveedorEntity } from '../proveedores/proveedor.entity.js';
import { SolicitudEntity } from '../solicitudes/solicitud.entity.js';
import { AvisosController } from './avisos.controller.js';
import { AvisosService } from './avisos.service.js';
import { SuscripcionEntity } from './suscripcion.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([SuscripcionEntity, AjusteEntity, ProveedorEntity, SolicitudEntity])],
  controllers: [AvisosController],
  providers: [AvisosService],
  exports: [AvisosService],
})
export class AvisosModule {}
