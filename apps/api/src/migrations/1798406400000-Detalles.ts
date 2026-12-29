import { MigrationInterface, QueryRunner } from 'typeorm';

export class Detalles1798406400000 implements MigrationInterface {
  name = 'Detalles1798406400000';

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE "auditoria" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP NOT NULL DEFAULT now(), "usuario_id" character varying NOT NULL, "rol" character varying NOT NULL, "accion" character varying NOT NULL, "detalle" text, CONSTRAINT "PK_auditoria_id" PRIMARY KEY ("id"))`);
    await q.query(`ALTER TABLE "resenas" ADD "respuesta" text`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE "resenas" DROP COLUMN "respuesta"`);
    await q.query(`DROP TABLE "auditoria"`);
  }
}
