import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export function typeOrmConfig(): TypeOrmModuleOptions {
  return {
    type: 'postgres',
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    username: process.env.DB_USER ?? 'moqugua',
    password: process.env.DB_PASSWORD ?? 'moqugua',
    database: process.env.DB_NAME ?? 'moqugua_info',
    autoLoadEntities: true,
    // En producción, las migraciones (ver src/migrations) son la única
    // forma de cambiar el esquema. synchronize solo se activa en local
    // cuando no hay migraciones corridas todavía, vía esta variable.
    synchronize: process.env.DB_SYNCHRONIZE === 'true',
    logging: process.env.DB_LOGGING === 'true',
  };
}
