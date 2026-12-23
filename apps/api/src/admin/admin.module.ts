import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProveedorEntity } from '../proveedores/proveedor.entity.js';
import { ArticuloEntity } from '../hub-cultural/articulo.entity.js';
import { ContactoEmergenciaEntity } from '../hub-cultural/contacto-emergencia.entity.js';
import { ResenaEntity } from '../proveedores/resena.entity.js';
import { AdminController } from './admin.controller.js';
import { AdminService } from './admin.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([ProveedorEntity, ArticuloEntity, ContactoEmergenciaEntity, ResenaEntity])],
  providers: [AdminService],
  controllers: [AdminController],
})
export class AdminModule {}
