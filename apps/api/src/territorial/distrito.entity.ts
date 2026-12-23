import { Column, Entity, ManyToOne, PrimaryColumn } from 'typeorm';
import { ProvinciaEntity } from './provincia.entity.js';

@Entity('distritos')
export class DistritoEntity {
  @PrimaryColumn()
  slug!: string;

  @Column()
  nombre!: string;

  @Column({ name: 'provincia_slug' })
  provinciaSlug!: string;

  @ManyToOne(() => ProvinciaEntity, (provincia) => provincia.distritos, { onDelete: 'CASCADE' })
  provincia!: ProvinciaEntity;
}
