import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Inicial1798059234179 } from '../migrations/1798059234179-Inicial.js';
import { Resenas1798147200000 } from '../migrations/1798147200000-Resenas.js';
import { Solicitudes1798233600000 } from '../migrations/1798233600000-Solicitudes.js';
import { Fase11798320000000 } from '../migrations/1798320000000-Fase1.js';
import { Detalles1798406400000 } from '../migrations/1798406400000-Detalles.js';

import { JuegosTransporte1798600000000 } from '../migrations/1798600000000-JuegosTransporte.js';

import { PlanesPuntos1798700000000 } from '../migrations/1798700000000-PlanesPuntos.js';
import { PedidosProveedores1798800000000 } from '../migrations/1798800000000-PedidosProveedores.js';
import { Avisos1798900000000 } from '../migrations/1798900000000-Avisos.js';

export function typeOrmConfig(): TypeOrmModuleOptions {
  return {
    type: 'postgres',
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    username: process.env.DB_USER ?? 'moqugua',
    password: process.env.DB_PASSWORD ?? 'moqugua',
    database: process.env.DB_NAME ?? 'moqugua_info',
    autoLoadEntities: true,
    // En producción, las migraciones (ver src/migrations; las nuevas se registran abajo) son la única
    // forma de cambiar el esquema. synchronize solo se activa en local
    // cuando no hay migraciones corridas todavía, vía esta variable.
    synchronize: process.env.DB_SYNCHRONIZE === 'true',
    // Sin synchronize, las migraciones pendientes se aplican al arrancar.
    migrations: [Inicial1798059234179, Resenas1798147200000, Solicitudes1798233600000, Fase11798320000000, Detalles1798406400000, JuegosTransporte1798600000000, PlanesPuntos1798700000000, PedidosProveedores1798800000000, Avisos1798900000000],
    migrationsRun: process.env.DB_SYNCHRONIZE !== 'true',
    logging: process.env.DB_LOGGING === 'true',
  };
}
