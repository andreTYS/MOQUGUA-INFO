import type { MigrationInterface, QueryRunner } from 'typeorm';

export class PedidosProveedores1798800000000 implements MigrationInterface {
  async up(q: QueryRunner) {
    await q.query(`ALTER TABLE "solicitudes" ADD "publico" boolean NOT NULL DEFAULT false`);
    await q.query(`ALTER TABLE "solicitudes" ADD "interesados" jsonb NOT NULL DEFAULT '[]'`);
  }

  async down(q: QueryRunner) {
    await q.query(`ALTER TABLE "solicitudes" DROP COLUMN "interesados"`);
    await q.query(`ALTER TABLE "solicitudes" DROP COLUMN "publico"`);
  }
}
