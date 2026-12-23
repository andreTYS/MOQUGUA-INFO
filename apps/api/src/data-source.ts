import { DataSource, DataSourceOptions } from 'typeorm';
import { typeOrmConfig } from './config/typeorm.config.js';

// Solo para la CLI de TypeORM (generar migraciones). Ver README.
export default new DataSource({
  ...(typeOrmConfig() as DataSourceOptions),
  entities: [new URL('./**/*.entity.js', import.meta.url).pathname],
  synchronize: false,
  migrationsRun: false,
});
