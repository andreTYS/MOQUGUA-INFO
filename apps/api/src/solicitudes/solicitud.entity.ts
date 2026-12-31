import { Column, Entity, Index } from 'typeorm';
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

  // Proveedores que pidieron el contacto (máximo 3).
  @Column({ type: 'jsonb', default: () => "'[]'" })
  interesados!: string[];
}
