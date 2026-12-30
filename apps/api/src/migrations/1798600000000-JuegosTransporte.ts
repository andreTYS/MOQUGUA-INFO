import { MigrationInterface, QueryRunner } from 'typeorm';

const BASE = '"id" uuid NOT NULL DEFAULT uuid_generate_v4(), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP NOT NULL DEFAULT now()';

export class JuegosTransporte1798600000000 implements MigrationInterface {
  name = 'JuegosTransporte1798600000000';

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE "preguntas" (${BASE}, "enunciado" character varying NOT NULL, "opciones" jsonb NOT NULL, "correcta" integer NOT NULL, "fotos" jsonb, "imagen" character varying, "credito" character varying, "video" character varying, "activa" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_preguntas_id" PRIMARY KEY ("id"))`);
    await q.query(`CREATE TABLE "premios" (${BASE}, "titulo" character varying NOT NULL, "negocio" character varying NOT NULL, "condiciones" text NOT NULL, "cantidad" integer NOT NULL, "vence_el" date, "activo" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_premios_id" PRIMARY KEY ("id"))`);
    await q.query(`CREATE TABLE "canjes" (${BASE}, "premio_id" uuid NOT NULL, "codigo" character varying NOT NULL, "whatsapp" character varying NOT NULL, "entregado" boolean NOT NULL DEFAULT false, CONSTRAINT "UQ_canjes_premio_whatsapp" UNIQUE ("premio_id", "whatsapp"), CONSTRAINT "PK_canjes_id" PRIMARY KEY ("id"))`);
    await q.query(`CREATE UNIQUE INDEX "IDX_canjes_codigo" ON "canjes" ("codigo")`);
    await q.query(`CREATE TABLE "lineas" (${BASE}, "nombre" character varying NOT NULL, "color" character varying NOT NULL, "provincia_slug" character varying NOT NULL, "pasaje" character varying, "horario" character varying, "ida_y_vuelta" boolean NOT NULL DEFAULT true, "recorrido" jsonb NOT NULL, CONSTRAINT "PK_lineas_id" PRIMARY KEY ("id"))`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE "lineas"`);
    await q.query(`DROP TABLE "canjes"`);
    await q.query(`DROP TABLE "premios"`);
    await q.query(`DROP TABLE "preguntas"`);
  }
}
