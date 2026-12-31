import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AjustesModule } from '../ajustes/ajustes.module.js';
import { ConsentimientoEntity } from '../consentimientos/consentimiento.entity.js';
import { ConsentimientosModule } from '../consentimientos/consentimientos.module.js';
import { ProveedorEntity } from '../proveedores/proveedor.entity.js';
import { UsuarioEntity } from '../usuarios/usuario.entity.js';
import { JugadoresController } from './jugadores.controller.js';
import { CuponEntity, LugarQrEntity, MovimientoEntity, ValeEntity } from './puntos.entity.js';
import { PuntosController } from './puntos.controller.js';
import { PuntosService } from './puntos.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([MovimientoEntity, CuponEntity, ValeEntity, LugarQrEntity, ProveedorEntity, UsuarioEntity, ConsentimientoEntity]),
    AjustesModule,
    ConsentimientosModule,
    JwtModule.registerAsync({
      useFactory: () => ({ secret: process.env.JWT_SECRET ?? 'cambia-este-secreto-en-produccion', signOptions: { expiresIn: '30d' } }),
    }),
  ],
  controllers: [JugadoresController, PuntosController],
  providers: [PuntosService],
  exports: [PuntosService],
})
export class PuntosModule {}
