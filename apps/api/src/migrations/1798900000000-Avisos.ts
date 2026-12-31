import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Avisos1798900000000 implements MigrationInterface {
  async up(q: QueryRunner) {
    await q.query(`CREATE TABLE "suscripciones" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP NOT NULL DEFAULT now(), "endpoint" text NOT NULL, "p256dh" character varying NOT NULL, "auth" character varying NOT NULL, "destino" character varying NOT NULL, CONSTRAINT "UQ_suscripciones_destino" UNIQUE ("endpoint", "destino"), CONSTRAINT "PK_suscripciones" PRIMARY KEY ("id"))`);
  }

  async down(q: QueryRunner) {
    await q.query(`DROP TABLE "suscripciones"`);
  }
}
