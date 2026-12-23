import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm';
import { DistritoEntity } from './distrito.entity.js';

@Entity('provincias')
export class ProvinciaEntity {
  @PrimaryColumn()
  slug!: string;

  @Column()
  nombre!: string;

  @Column('text', { array: true, name: 'centros_poblados_referencia', default: '{}' })
  centrosPobladosReferencia!: string[];

  @OneToMany(() => DistritoEntity, (distrito) => distrito.provincia)
  distritos!: DistritoEntity[];
}
