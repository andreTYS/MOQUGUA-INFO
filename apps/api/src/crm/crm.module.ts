import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConsentimientoEntity } from '../consentimientos/consentimiento.entity.js';
import { ProveedorEntity } from '../proveedores/proveedor.entity.js';
import { SolicitudEntity } from '../solicitudes/solicitud.entity.js';
import { UsuarioEntity } from '../usuarios/usuario.entity.js';
import { AuditoriaEntity } from './auditoria.entity.js';
import { AuditoriaInterceptor } from './auditoria.interceptor.js';
import { CrmController } from './crm.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([ProveedorEntity, SolicitudEntity, ConsentimientoEntity, UsuarioEntity, AuditoriaEntity])],
  controllers: [CrmController],
  providers: [{ provide: APP_INTERCEPTOR, useClass: AuditoriaInterceptor }],
})
export class CrmModule {}
