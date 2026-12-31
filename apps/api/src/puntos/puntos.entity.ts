import { Column, Entity, Index, Unique } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';

// Libro de puntos: el saldo es la suma. La restricción única impide cobrar dos veces lo mismo.
@Entity('movimientos_puntos')
@Unique('UQ_movimientos_referencia', ['usuarioId', 'motivo', 'referencia'])
export class MovimientoEntity extends BaseEntity {
  @Column({ name: 'usuario_id', type: 'uuid' })
  usuarioId!: string;

  @Column('int')
  puntos!: number;

  @Column()
  motivo!: 'registro' | 'trivia' | 'ruleta' | 'raspa' | 'qr' | 'cupon' | 'ajuste';

  @Column()
  referencia!: string;

  @Column()
  detalle!: string;
}

@Entity('cupones')
export class CuponEntity extends BaseEntity {
  @Column()
  titulo!: string;

  @Column()
  negocio!: string;

  @Column({ name: 'proveedor_id', type: 'uuid', nullable: true })
  proveedorId!: string | null;

  @Column('text')
  descripcion!: string;

  @Column({ type: 'int', default: 0 })
  costo!: number;

  @Column('int')
  stock!: number;

  @Column({ name: 'vence_el', type: 'date', nullable: true })
  venceEl!: string | null;

  // Los que crea un negocio esperan a que el equipo les ponga precio en puntos.
  @Column({ default: 'pendiente' })
  estado!: 'pendiente' | 'activo' | 'pausado';
}

// Cupón canjeado por una persona; el código se usa una sola vez.
@Entity('vales')
export class ValeEntity extends BaseEntity {
  @Column({ name: 'cupon_id', type: 'uuid' })
  cuponId!: string;

  @Column({ name: 'usuario_id', type: 'uuid' })
  usuarioId!: string;

  @Index('IDX_vales_codigo', { unique: true })
  @Column()
  codigo!: string;

  @Column({ default: 'emitido' })
  estado!: 'emitido' | 'usado';
}

// Lugar con código QR (pasaporte del explorador).
@Entity('lugares_qr')
export class LugarQrEntity extends BaseEntity {
  @Column()
  nombre!: string;

  @Index('IDX_lugares_qr_codigo', { unique: true })
  @Column()
  codigo!: string;

  @Column('int')
  puntos!: number;

  @Column({ default: true })
  activo!: boolean;
}
