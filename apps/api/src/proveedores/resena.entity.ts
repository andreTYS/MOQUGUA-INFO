import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';

// Reseñas de usuarios (PRD secc. 4.2). Se publican solo tras moderación.
@Entity('resenas')
export class ResenaEntity extends BaseEntity {
  @Index()
  @Column({ name: 'proveedor_id', type: 'uuid' })
  proveedorId!: string;

  @Column()
  nombre!: string;

  @Column({ type: 'smallint' })
  estrellas!: number;

  @Column('text')
  comentario!: string;

  @Column('text', { nullable: true })
  respuesta?: string | null;

  @Index()
  @Column({ default: 'pendiente' })
  estado!: 'pendiente' | 'aprobado' | 'rechazado';
}
