import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity('ajustes')
export class AjusteEntity {
  @PrimaryColumn()
  clave!: string;

  @Column('jsonb')
  valor!: object;

  @UpdateDateColumn({ name: 'actualizado_en' })
  actualizadoEn!: Date;
}
