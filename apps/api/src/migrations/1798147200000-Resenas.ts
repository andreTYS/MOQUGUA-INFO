import { MigrationInterface, QueryRunner } from 'typeorm';

export class Resenas1798147200000 implements MigrationInterface {
  name = 'Resenas1798147200000';

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE "resenas" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP NOT NULL DEFAULT now(), "proveedor_id" uuid NOT NULL, "nombre" character varying NOT NULL, "estrellas" smallint NOT NULL, "comentario" text NOT NULL, "estado" character varying NOT NULL DEFAULT 'pendiente', CONSTRAINT "PK_resenas_id" PRIMARY KEY ("id"))`);
    await q.query(`CREATE INDEX "IDX_resenas_proveedor" ON "resenas" ("proveedor_id")`);
    await q.query(`CREATE INDEX "IDX_resenas_estado" ON "resenas" ("estado")`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE "resenas"`);
  }
}
