import { Column, Entity, Index, Unique } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';

// Pedido de un servicio (versión simple de "Solicitar cotización rápida", PRD secc. 5).
// No es público: lo ven el equipo y los proveedores aprobados del mismo servicio y provincia.
@Entity('solicitudes')
export class SolicitudEntity extends BaseEntity {
  @Column()
  nombre!: string;

  @Column()
  whatsapp!: string;

  @Column({ name: 'categoria_slug' })
  categoriaSlug!: string;

  @Column({ name: 'subcategoria_slug' })
  subcategoriaSlug!: string;

  @Column({ name: 'provincia_slug' })
  provinciaSlug!: string;

  @Column({ name: 'distrito_slug' })
  distritoSlug!: string;

  @Column('text')
  descripcion!: string;

  @Index()
  @Column({ default: 'nueva' })
  estado!: 'nueva' | 'atendida';

  // Falso en los pedidos anteriores: esas personas no autorizaron que los proveedores lo vean.
  @Column({ default: false })
  publico!: boolean;

  // Enlace privado con el que el cliente ve las propuestas y elige (no tiene cuenta).
  @Index('IDX_solicitudes_token', { unique: true })
  @Column({ type: 'varchar', nullable: true })
  token!: string | null;

  @Column({ name: 'elegida_id', type: 'uuid', nullable: true })
  elegidaId!: string | null;
}

// Cotización que un proveedor envía a un pedido.
@Entity('propuestas')
@Unique('UQ_propuestas_proveedor', ['solicitudId', 'proveedorId'])
export class PropuestaEntity extends BaseEntity {
  @Column({ name: 'solicitud_id', type: 'uuid' })
  solicitudId!: string;

  @Column({ name: 'proveedor_id', type: 'uuid' })
  proveedorId!: string;

  @Column('numeric', { precision: 10, scale: 2, transformer: { to: (v: number) => v, from: Number } })
  precio!: number;

  @Column('text')
  mensaje!: string;
}
