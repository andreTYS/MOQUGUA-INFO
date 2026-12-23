import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';

export type TipoArticulo = 'historia' | 'geografia' | 'noticia' | 'dato_curioso' | 'evento';

// Hub de Conocimiento Regional — PRD secc. 4.5.
@Entity('articulos')
export class ArticuloEntity extends BaseEntity {
  @Column()
  titulo!: string;

  @Index({ unique: true })
  @Column()
  slug!: string;

  @Index()
  @Column()
  tipo!: TipoArticulo;

  @Column('text')
  contenido!: string;

  @Column({ name: 'imagen_portada_url', nullable: true })
  imagenPortadaUrl?: string;

  @Index()
  @Column({ name: 'provincia_slug', nullable: true })
  provinciaSlug?: string;

  @Index()
  @Column({ name: 'distrito_slug', nullable: true })
  distritoSlug?: string;

  // Solo para tipo = 'evento': fecha del evento, para el calendario filtrable.
  @Column({ name: 'fecha_evento', type: 'timestamptz', nullable: true })
  fechaEvento?: Date;

  @Column({ default: true })
  publicado!: boolean;
}
