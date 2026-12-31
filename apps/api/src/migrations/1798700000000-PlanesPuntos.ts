import { MigrationInterface, QueryRunner } from 'typeorm';

const BASE = '"id" uuid NOT NULL DEFAULT uuid_generate_v4(), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP NOT NULL DEFAULT now()';

export class PlanesPuntos1798700000000 implements MigrationInterface {
  name = 'PlanesPuntos1798700000000';

  async up(q: QueryRunner): Promise<void> {
    const tabla = (nombre: string, columnas: string) => q.query(`CREATE TABLE "${nombre}" (${BASE}, ${columnas}, CONSTRAINT "PK_${nombre}" PRIMARY KEY ("id"))`);
    await q.query('ALTER TABLE "proveedores" ADD "plan_vence" date');
    await q.query('CREATE TABLE "ajustes" ("clave" character varying NOT NULL, "valor" jsonb NOT NULL, "actualizado_en" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_ajustes" PRIMARY KEY ("clave"))');
    await q.query('CREATE TABLE "estadisticas_dia" ("proveedor_id" uuid NOT NULL, "fecha" date NOT NULL, "visitas" integer NOT NULL DEFAULT 0, "clics" integer NOT NULL DEFAULT 0, CONSTRAINT "PK_estadisticas_dia" PRIMARY KEY ("proveedor_id", "fecha"))');
    await tabla('cobros', '"proveedor_id" uuid NOT NULL, "plan" character varying NOT NULL, "meses" integer NOT NULL, "monto" numeric(10,2) NOT NULL, "metodo" character varying NOT NULL, "operacion" character varying, "estado" character varying NOT NULL DEFAULT \'pendiente\'');
    await q.query('CREATE INDEX "IDX_cobros_proveedor" ON "cobros" ("proveedor_id")');
    await tabla('reservas', '"proveedor_id" uuid NOT NULL, "codigo" character varying NOT NULL, "nombre" character varying NOT NULL, "whatsapp" character varying NOT NULL, "fecha" date NOT NULL, "hora" character varying, "detalle" text NOT NULL, "estado" character varying NOT NULL DEFAULT \'pendiente\'');
    await q.query('CREATE INDEX "IDX_reservas_proveedor" ON "reservas" ("proveedor_id")');
    await tabla('movimientos_puntos', '"usuario_id" uuid NOT NULL, "puntos" integer NOT NULL, "motivo" character varying NOT NULL, "referencia" character varying NOT NULL, "detalle" character varying NOT NULL, CONSTRAINT "UQ_movimientos_referencia" UNIQUE ("usuario_id", "motivo", "referencia")');
    await tabla('cupones', '"titulo" character varying NOT NULL, "negocio" character varying NOT NULL, "proveedor_id" uuid, "descripcion" text NOT NULL, "costo" integer NOT NULL DEFAULT 0, "stock" integer NOT NULL, "vence_el" date, "estado" character varying NOT NULL DEFAULT \'pendiente\'');
    await tabla('vales', '"cupon_id" uuid NOT NULL, "usuario_id" uuid NOT NULL, "codigo" character varying NOT NULL, "estado" character varying NOT NULL DEFAULT \'emitido\'');
    await q.query('CREATE UNIQUE INDEX "IDX_vales_codigo" ON "vales" ("codigo")');
    await tabla('lugares_qr', '"nombre" character varying NOT NULL, "codigo" character varying NOT NULL, "puntos" integer NOT NULL, "activo" boolean NOT NULL DEFAULT true');
    await q.query('CREATE UNIQUE INDEX "IDX_lugares_qr_codigo" ON "lugares_qr" ("codigo")');
  }

  async down(q: QueryRunner): Promise<void> {
    for (const t of ['lugares_qr', 'vales', 'cupones', 'movimientos_puntos', 'reservas', 'cobros', 'estadisticas_dia', 'ajustes']) await q.query(`DROP TABLE "${t}"`);
    await q.query('ALTER TABLE "proveedores" DROP COLUMN "plan_vence"');
  }
}
