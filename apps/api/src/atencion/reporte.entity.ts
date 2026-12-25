import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';

// "Reportar información desactualizada" (PRD secc. 10).
@Entity('reportes')
export class ReporteEntity extends BaseEntity {
  @Column({ name: 'proveedor_id', type: 'uuid' })
  proveedorId!: string;

  @Column()
  motivo!: string;

  @Column('text', { nullable: true })
  detalle?: string;

  @Index()
  @Column({ default: 'pendiente' })
  estado!: 'pendiente' | 'atendido';
}
