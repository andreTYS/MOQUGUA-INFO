import { MigrationInterface, QueryRunner } from 'typeorm';

export class Fase11798320000000 implements MigrationInterface {
  name = 'Fase11798320000000';

  async up(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE "proveedores" ADD "horario" jsonb, ADD "servicios" jsonb NOT NULL DEFAULT '[]'`);
    await q.query(`CREATE TABLE "reportes" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP NOT NULL DEFAULT now(), "proveedor_id" uuid NOT NULL, "motivo" character varying NOT NULL, "detalle" text, "estado" character varying NOT NULL DEFAULT 'pendiente', CONSTRAINT "PK_reportes_id" PRIMARY KEY ("id"))`);
    await q.query(`CREATE INDEX "IDX_reportes_estado" ON "reportes" ("estado")`);
    await q.query(`ALTER TABLE "solicitudes_arco" ADD "nombre" character varying, ADD "contacto" character varying, ADD "detalle" text`);
    await q.query(`ALTER TABLE "usuarios" ADD "totp_secreto" character varying, ADD "totp_activo" boolean NOT NULL DEFAULT false`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE "usuarios" DROP COLUMN "totp_secreto", DROP COLUMN "totp_activo"`);
    await q.query(`ALTER TABLE "solicitudes_arco" DROP COLUMN "nombre", DROP COLUMN "contacto", DROP COLUMN "detalle"`);
    await q.query(`DROP TABLE "reportes"`);
    await q.query(`ALTER TABLE "proveedores" DROP COLUMN "horario", DROP COLUMN "servicios"`);
  }
}
