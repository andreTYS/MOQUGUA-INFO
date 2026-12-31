import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProveedorEntity } from '../proveedores/proveedor.entity.js';
import { ResenaEntity } from '../proveedores/resena.entity.js';
import { UsuariosModule } from '../usuarios/usuarios.module.js';
import { AjustesModule } from '../ajustes/ajustes.module.js';
import { CuentasController } from './cuentas.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([ProveedorEntity, ResenaEntity]), UsuariosModule, AjustesModule],
  controllers: [CuentasController],
})
export class CuentasModule {}
