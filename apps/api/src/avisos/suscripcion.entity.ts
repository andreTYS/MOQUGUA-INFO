import { Column, Entity, Unique } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';

// Un teléfono o navegador que pidió avisos, para una ficha o para un pedido.
@Entity('suscripciones')
@Unique('UQ_suscripciones_destino', ['endpoint', 'destino'])
export class SuscripcionEntity extends BaseEntity {
  @Column('text')
  endpoint!: string;

  @Column()
  p256dh!: string;

  @Column()
  auth!: string;

  // "proveedor:<id>:<usuarioId>" o "pedido:<id>"
  @Column()
  destino!: string;
}
