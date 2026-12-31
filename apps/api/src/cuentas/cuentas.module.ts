import { AuthModule } from '../auth/auth.module.js';
import { ConsentimientosModule } from '../consentimientos/consentimientos.module.js';
import { ServiciosController } from './servicios.controller.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProveedorEntity } from '../proveedores/proveedor.entity.js';
import { ResenaEntity } from '../proveedores/resena.entity.js';
import { UsuariosModule } from '../usuarios/usuarios.module.js';
import { AjustesModule } from '../ajustes/ajustes.module.js';
import { CuentasController } from './cuentas.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([ProveedorEntity, ResenaEntity]), UsuariosModule, AjustesModule, ConsentimientosModule, AuthModule],
  controllers: [CuentasController, ServiciosController],
})
export class CuentasModule {}
