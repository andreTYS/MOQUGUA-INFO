import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TerritorialModule } from './territorial/territorial.module.js';
import { CategoriasModule } from './categorias/categorias.module.js';
import { ProveedoresModule } from './proveedores/proveedores.module.js';
import { UsuariosModule } from './usuarios/usuarios.module.js';
import { ConsentimientosModule } from './consentimientos/consentimientos.module.js';
import { HubCulturalModule } from './hub-cultural/hub-cultural.module.js';
import { SolicitudesModule } from './solicitudes/solicitudes.module.js';
import { CuentasModule } from './cuentas/cuentas.module.js';
import { AtencionModule } from './atencion/atencion.module.js';
import { CrmModule } from './crm/crm.module.js';
import { JuegosModule } from './juegos/juegos.module.js';
import { TransporteModule } from './transporte/transporte.module.js';
import { AjustesModule } from './ajustes/ajustes.module.js';
import { PlanesModule } from './planes/planes.module.js';
import { PuntosModule } from './puntos/puntos.module.js';
import { AdminModule } from './admin/admin.module.js';
import { AuthModule } from './auth/auth.module.js';
import { AvisosModule } from './avisos/avisos.module.js';
import { typeOrmConfig } from './config/typeorm.config.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({ useFactory: typeOrmConfig }),
    TerritorialModule,
    CategoriasModule,
    ProveedoresModule,
    UsuariosModule,
    ConsentimientosModule,
    HubCulturalModule,
    AuthModule,
    AdminModule,
    CrmModule,
    AtencionModule,
    CuentasModule,
    SolicitudesModule,
    JuegosModule,
    TransporteModule,
    AjustesModule,
    PlanesModule,
    PuntosModule,
    AvisosModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
