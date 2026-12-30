import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';

// Línea de combi o bus; el recorrido lo dibuja el equipo en el mapa.
@Entity('lineas')
export class LineaEntity extends BaseEntity {
  @Column()
  nombre!: string;

  @Column()
  color!: string;

  @Column({ name: 'provincia_slug' })
  provinciaSlug!: string;

  @Column({ type: 'varchar', nullable: true })
  pasaje!: string | null;

  @Column({ type: 'varchar', nullable: true })
  horario!: string | null;

  @Column({ name: 'ida_y_vuelta', default: true })
  idaYVuelta!: boolean;

  @Column('jsonb')
  recorrido!: [number, number][];
}
