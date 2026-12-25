import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';
import type { SolicitudArco } from '@moqugua/shared';

// Autogestión de derechos ARCO (Acceso, Rectificación, Cancelación,
// Oposición) exigida por la Ley N° 29733 — PRD secc. 4.7.
@Entity('solicitudes_arco')
export class SolicitudArcoEntity extends BaseEntity {
  @Index()
  @Column({ name: 'usuario_id' })
  usuarioId!: string;

  @Column()
  tipo!: SolicitudArco;

  @Column({ nullable: true })
  nombre?: string;

  @Column({ nullable: true })
  contacto?: string;

  @Column('text', { nullable: true })
  detalle?: string;

  @Column({ default: 'pendiente' })
  estado!: 'pendiente' | 'atendida';

  @Column({ name: 'atendido_en', type: 'timestamptz', nullable: true })
  atendidoEn?: Date;
}
