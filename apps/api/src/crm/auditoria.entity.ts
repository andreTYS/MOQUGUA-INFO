import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';

// Registro de acciones del equipo (PRD secc. 4.8).
@Entity('auditoria')
export class AuditoriaEntity extends BaseEntity {
  @Column({ name: 'usuario_id' })
  usuarioId!: string;

  @Column()
  rol!: string;

  @Column()
  accion!: string;

  @Column('text', { nullable: true })
  detalle?: string;
}
