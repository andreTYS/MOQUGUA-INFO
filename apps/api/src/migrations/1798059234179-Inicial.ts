import { MigrationInterface, QueryRunner } from "typeorm";

export class Inicial1798059234179 implements MigrationInterface {
    name = 'Inicial1798059234179'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS postgis`);
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
        await queryRunner.query(`CREATE TABLE "subcategorias" ("slug" character varying NOT NULL, "nombre" character varying NOT NULL, "categoria_slug" character varying NOT NULL, CONSTRAINT "PK_4bbc667b6078230a8cba7e949d5" PRIMARY KEY ("slug"))`);
        await queryRunner.query(`CREATE TABLE "categorias" ("slug" character varying NOT NULL, "nombre" character varying NOT NULL, CONSTRAINT "PK_d7c32fbaefae4a73773e52c3165" PRIMARY KEY ("slug"))`);
        await queryRunner.query(`CREATE TABLE "registros_consentimiento" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP NOT NULL DEFAULT now(), "usuario_id" character varying NOT NULL, "tipo_documento" character varying NOT NULL, "canal" character varying, "aceptado" boolean NOT NULL, "ip" character varying NOT NULL, CONSTRAINT "PK_3dfb42116ffd8d01d4411b911e9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_0233502fc3bdb33e5569a282c6" ON "registros_consentimiento"  ("usuario_id") `);
        await queryRunner.query(`CREATE TABLE "solicitudes_arco" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP NOT NULL DEFAULT now(), "usuario_id" character varying NOT NULL, "tipo" character varying NOT NULL, "estado" character varying NOT NULL DEFAULT 'pendiente', "atendido_en" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_99b3287af145124a4ea16e0a38b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_fab33ce3688be6477a53270d8f" ON "solicitudes_arco"  ("usuario_id") `);
        await queryRunner.query(`CREATE TABLE "articulos" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP NOT NULL DEFAULT now(), "titulo" character varying NOT NULL, "slug" character varying NOT NULL, "tipo" character varying NOT NULL, "contenido" text NOT NULL, "imagen_portada_url" character varying, "provincia_slug" character varying, "distrito_slug" character varying, "fecha_evento" TIMESTAMP WITH TIME ZONE, "publicado" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_c0b7bae1b9e1d86fa63a0c924b8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_6069aff6a43ab9bafcfce8ced3" ON "articulos"  ("slug") `);
        await queryRunner.query(`CREATE INDEX "IDX_0d471edab2a2492fde1df5605e" ON "articulos"  ("tipo") `);
        await queryRunner.query(`CREATE INDEX "IDX_dba8bea1e41e9d2c4239c53d0c" ON "articulos"  ("provincia_slug") `);
        await queryRunner.query(`CREATE INDEX "IDX_8d245832b6515c624b9eb63280" ON "articulos"  ("distrito_slug") `);
        await queryRunner.query(`CREATE TABLE "contactos_emergencia" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP NOT NULL DEFAULT now(), "nombre" character varying NOT NULL, "categoria" character varying NOT NULL, "telefono" character varying NOT NULL, "provincia_slug" character varying NOT NULL, "distrito_slug" character varying, CONSTRAINT "PK_ab94724bf63907a98709212230d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_d7229db54a7bcfa78fd4359bff" ON "contactos_emergencia"  ("provincia_slug") `);
        await queryRunner.query(`CREATE TABLE "proveedores" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP NOT NULL DEFAULT now(), "razon_social_o_nombre" character varying NOT NULL, "ruc_o_dni" character varying, "categoria_slug" character varying NOT NULL, "subcategoria_slug" character varying, "provincia_slug" character varying NOT NULL, "distrito_slug" character varying NOT NULL, "direccion_referencial" character varying, "ubicacion" geography(Point,4326), "descripcion" text, "galeria_urls" text array NOT NULL DEFAULT '{}', "horarios_atencion" character varying, "metodos_pago_aceptados" text array NOT NULL DEFAULT '{}', "contacto" jsonb NOT NULL DEFAULT '{}', "plan" character varying NOT NULL DEFAULT 'basico', "estado_moderacion" character varying NOT NULL DEFAULT 'pendiente', "sello_verificado" boolean NOT NULL DEFAULT false, "clics_whatsapp" integer NOT NULL DEFAULT '0', "visitas_perfil" integer NOT NULL DEFAULT '0', "usuario_id" character varying, CONSTRAINT "PK_1dcf121f19f362fb1b4c0a493a9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_e9e3b8c232c7b1964e4d087224" ON "proveedores"  ("categoria_slug") `);
        await queryRunner.query(`CREATE INDEX "IDX_ed28ede3943b8d90551fe4a2e1" ON "proveedores"  ("provincia_slug") `);
        await queryRunner.query(`CREATE INDEX "IDX_d99dffe09f9ac331e14c0ea334" ON "proveedores"  ("distrito_slug") `);
        await queryRunner.query(`CREATE INDEX "IDX_5d0623e96ea5e4b8d5649aeac5" ON "proveedores" USING gist ("ubicacion") `);
        await queryRunner.query(`CREATE INDEX "IDX_7fa098b785798ff4c48659499c" ON "proveedores"  ("estado_moderacion") `);
        await queryRunner.query(`CREATE TABLE "provincias" ("slug" character varying NOT NULL, "nombre" character varying NOT NULL, "centros_poblados_referencia" text array NOT NULL DEFAULT '{}', CONSTRAINT "PK_a9e154184429f62e4ece1bb2c73" PRIMARY KEY ("slug"))`);
        await queryRunner.query(`CREATE TABLE "distritos" ("slug" character varying NOT NULL, "nombre" character varying NOT NULL, "provincia_slug" character varying NOT NULL, CONSTRAINT "PK_189af5a561657652384f2382fb0" PRIMARY KEY ("slug"))`);
        await queryRunner.query(`CREATE TABLE "usuarios" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP NOT NULL DEFAULT now(), "nombre" character varying, "correo" character varying, "telefono_whatsapp" character varying, "password_hash" character varying, "distrito_residencia_slug" character varying, "rol" character varying NOT NULL DEFAULT 'local', "modo_preferido" character varying, CONSTRAINT "PK_d7281c63c176e152e4c531594a8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_17ac20002bbea9c8da76500c2b" ON "usuarios"  ("correo") WHERE correo IS NOT NULL`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_ca25fc63c64dfcd618f2803971" ON "usuarios"  ("telefono_whatsapp") WHERE telefono_whatsapp IS NOT NULL`);
        await queryRunner.query(`ALTER TABLE "subcategorias" ADD CONSTRAINT "FK_743e4d93214d6f92dee38cc7081" FOREIGN KEY ("categoria_slug") REFERENCES "categorias"("slug") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "distritos" ADD CONSTRAINT "FK_6cc024d4fd88cb339fbe8521ff0" FOREIGN KEY ("provincia_slug") REFERENCES "provincias"("slug") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "distritos" DROP CONSTRAINT "FK_6cc024d4fd88cb339fbe8521ff0"`);
        await queryRunner.query(`ALTER TABLE "subcategorias" DROP CONSTRAINT "FK_743e4d93214d6f92dee38cc7081"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_ca25fc63c64dfcd618f2803971"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_17ac20002bbea9c8da76500c2b"`);
        await queryRunner.query(`DROP TABLE "usuarios"`);
        await queryRunner.query(`DROP TABLE "distritos"`);
        await queryRunner.query(`DROP TABLE "provincias"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_7fa098b785798ff4c48659499c"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_5d0623e96ea5e4b8d5649aeac5"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_d99dffe09f9ac331e14c0ea334"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_ed28ede3943b8d90551fe4a2e1"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_e9e3b8c232c7b1964e4d087224"`);
        await queryRunner.query(`DROP TABLE "proveedores"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_d7229db54a7bcfa78fd4359bff"`);
        await queryRunner.query(`DROP TABLE "contactos_emergencia"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_8d245832b6515c624b9eb63280"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_dba8bea1e41e9d2c4239c53d0c"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_0d471edab2a2492fde1df5605e"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_6069aff6a43ab9bafcfce8ced3"`);
        await queryRunner.query(`DROP TABLE "articulos"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_fab33ce3688be6477a53270d8f"`);
        await queryRunner.query(`DROP TABLE "solicitudes_arco"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_0233502fc3bdb33e5569a282c6"`);
        await queryRunner.query(`DROP TABLE "registros_consentimiento"`);
        await queryRunner.query(`DROP TABLE "categorias"`);
        await queryRunner.query(`DROP TABLE "subcategorias"`);
    }

}
