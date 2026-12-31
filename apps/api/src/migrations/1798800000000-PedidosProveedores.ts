import type { MigrationInterface, QueryRunner } from 'typeorm';

export class PedidosProveedores1798800000000 implements MigrationInterface {
  async up(q: QueryRunner) {
    await q.query(`ALTER TABLE "solicitudes" ADD "publico" boolean NOT NULL DEFAULT false`);
    await q.query(`ALTER TABLE "solicitudes" ADD "token" character varying`);
    await q.query(`ALTER TABLE "solicitudes" ADD "elegida_id" uuid`);
    await q.query(`CREATE UNIQUE INDEX "IDX_solicitudes_token" ON "solicitudes" ("token")`);
    await q.query(`CREATE TABLE "propuestas" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP NOT NULL DEFAULT now(), "solicitud_id" uuid NOT NULL, "proveedor_id" uuid NOT NULL, "precio" numeric(10,2) NOT NULL, "mensaje" text NOT NULL, CONSTRAINT "UQ_propuestas_proveedor" UNIQUE ("solicitud_id", "proveedor_id"), CONSTRAINT "PK_propuestas" PRIMARY KEY ("id"))`);
  }

  async down(q: QueryRunner) {
    await q.query(`DROP TABLE "propuestas"`);
    await q.query(`DROP INDEX "public"."IDX_solicitudes_token"`);
    await q.query(`ALTER TABLE "solicitudes" DROP COLUMN "elegida_id"`);
    await q.query(`ALTER TABLE "solicitudes" DROP COLUMN "token"`);
    await q.query(`ALTER TABLE "solicitudes" DROP COLUMN "publico"`);
  }
}
