import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

// NOTA: este e2e levanta el AppModule completo, que incluye
// TypeOrmModule.forRootAsync() — requiere una base PostgreSQL+PostGIS
// corriendo y alcanzable (ver infra/docker-compose.yml) para pasar.
describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/api')
      .expect(200)
      .expect({ servicio: 'moquegua.info API', estado: 'ok' });
  });

  afterEach(async () => {
    await app.close();
  });
});
