import { MigrationInterface, QueryRunner } from 'typeorm';

export class Solicitudes1798233600000 implements MigrationInterface {
  name = 'Solicitudes1798233600000';

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE "solicitudes" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP NOT NULL DEFAULT now(), "nombre" character varying NOT NULL, "whatsapp" character varying NOT NULL, "categoria_slug" character varying NOT NULL, "subcategoria_slug" character varying NOT NULL, "provincia_slug" character varying NOT NULL, "distrito_slug" character varying NOT NULL, "descripcion" text NOT NULL, "estado" character varying NOT NULL DEFAULT 'nueva', CONSTRAINT "PK_solicitudes_id" PRIMARY KEY ("id"))`);
    await q.query(`CREATE INDEX "IDX_solicitudes_estado" ON "solicitudes" ("estado")`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE "solicitudes"`);
  }
}
