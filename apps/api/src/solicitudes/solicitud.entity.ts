import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';

// Pedido de un servicio (versión simple de "Solicitar cotización rápida", PRD secc. 5).
// Nunca es público: solo lo ve el equipo en el panel.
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
}
