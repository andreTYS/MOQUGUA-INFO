import { Column, Entity, Index, PrimaryColumn } from 'typeorm';
import type { PlanProveedor } from '@moqugua/shared';
import { BaseEntity } from '../common/base.entity.js';

// Pago de un plan por Yape o transferencia; el equipo lo confirma contra su cuenta.
@Entity('cobros')
export class CobroEntity extends BaseEntity {
  @Index('IDX_cobros_proveedor')
  @Column({ name: 'proveedor_id', type: 'uuid' })
  proveedorId!: string;

  @Column()
  plan!: PlanProveedor;

  @Column('int')
  meses!: number;

  @Column('numeric', { precision: 10, scale: 2, transformer: { to: (v: number) => v, from: Number } })
  monto!: number;

  @Column()
  metodo!: string;

  @Column({ type: 'varchar', nullable: true })
  operacion!: string | null;

  @Column({ default: 'pendiente' })
  estado!: 'pendiente' | 'confirmado' | 'rechazado';
}

@Entity('reservas')
export class ReservaEntity extends BaseEntity {
  @Index('IDX_reservas_proveedor')
  @Column({ name: 'proveedor_id', type: 'uuid' })
  proveedorId!: string;

  @Column()
  codigo!: string;

  @Column()
  nombre!: string;

  @Column()
  whatsapp!: string;

  @Column({ type: 'date' })
  fecha!: string;

  @Column({ type: 'varchar', nullable: true })
  hora!: string | null;

  @Column('text')
  detalle!: string;

  @Column({ default: 'pendiente' })
  estado!: 'pendiente' | 'confirmada' | 'rechazada' | 'atendida';
}

// Visitas y clics por día, para las estadísticas del negocio.
@Entity('estadisticas_dia')
export class EstadisticaDiaEntity {
  @PrimaryColumn({ name: 'proveedor_id', type: 'uuid' })
  proveedorId!: string;

  @PrimaryColumn({ type: 'date' })
  fecha!: string;

  @Column({ type: 'int', default: 0 })
  visitas!: number;

  @Column({ type: 'int', default: 0 })
  clics!: number;
}
