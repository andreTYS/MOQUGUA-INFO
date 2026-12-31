import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';
import type {
  CanalContacto,
  EstadoModeracion,
  Horario,
  MetodoPago,
  Servicio,
  PlanProveedor,
} from '@moqugua/shared';

@Entity('proveedores')
export class ProveedorEntity extends BaseEntity {
  @Column({ name: 'razon_social_o_nombre' })
  razonSocialONombre!: string;

  @Column({ name: 'ruc_o_dni', nullable: true })
  rucODni?: string;

  @Index()
  @Column({ name: 'categoria_slug' })
  categoriaSlug!: string;

  @Column({ name: 'subcategoria_slug', nullable: true })
  subcategoriaSlug?: string;

  @Index()
  @Column({ name: 'provincia_slug' })
  provinciaSlug!: string;

  @Index()
  @Column({ name: 'distrito_slug' })
  distritoSlug!: string;

  @Column({ name: 'direccion_referencial', nullable: true })
  direccionReferencial?: string;

  // Columna geoespacial PostGIS — permite búsquedas "a menos de 3 km"
  // con ST_DWithin (PRD secc. 6.2). Nullable: un proveedor puede
  // registrarse solo con distrito, sin precisión de punto todavía.
  @Index({ spatial: true })
  @Column('geography', { spatialFeatureType: 'Point', srid: 4326, nullable: true })
  ubicacion?: string;

  @Column('text', { nullable: true })
  descripcion?: string;

  @Column('text', { array: true, name: 'galeria_urls', default: '{}' })
  galeriaUrls!: string[];

  @Column({ name: 'horarios_atencion', nullable: true })
  horariosAtencion?: string;

  @Column('text', { array: true, name: 'metodos_pago_aceptados', default: '{}' })
  metodosPagoAceptados!: MetodoPago[];

  @Column('jsonb', { default: {} })
  contacto!: CanalContacto;

  @Column('jsonb', { nullable: true })
  horario?: Horario | null;

  @Column('jsonb', { default: [] })
  servicios!: Servicio[];

  @Column({ default: 'basico' })
  plan!: PlanProveedor;

  @Column({ name: 'plan_vence', type: 'date', nullable: true })
  planVence?: string | null;

  @Index()
  @Column({ name: 'estado_moderacion', default: 'pendiente' })
  estadoModeracion!: EstadoModeracion;

  @Column({ name: 'sello_verificado', default: false })
  selloVerificado!: boolean;

  @Column({ name: 'clics_whatsapp', default: 0 })
  clicsWhatsapp!: number;

  @Column({ name: 'visitas_perfil', default: 0 })
  visitasPerfil!: number;

  @Column({ name: 'usuario_id', nullable: true })
  usuarioId?: string;
}
