import { Column, Entity, Index, Unique } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';

// Pregunta visual de la trivia: foto subida (nombre de archivo), foto del sitio (/trivia/x.webp) o video.
@Entity('preguntas')
export class PreguntaEntity extends BaseEntity {
  @Column()
  enunciado!: string;

  @Column('jsonb')
  opciones!: string[];

  @Column('int')
  correcta!: number;

  // Una foto por opción: se responde tocando la imagen.
  @Column({ type: 'jsonb', nullable: true })
  fotos!: string[] | null;

  @Column({ type: 'varchar', nullable: true })
  imagen!: string | null;

  @Column({ type: 'varchar', nullable: true })
  credito!: string | null;

  @Column({ type: 'varchar', nullable: true })
  video!: string | null;

  @Column({ default: true })
  activa!: boolean;
}

// Premio que ofrece un negocio auspiciador.
@Entity('premios')
export class PremioEntity extends BaseEntity {
  @Column()
  titulo!: string;

  @Column()
  negocio!: string;

  @Column('text')
  condiciones!: string;

  @Column('int')
  cantidad!: number;

  @Column({ name: 'vence_el', type: 'date', nullable: true })
  venceEl!: string | null;

  @Column({ default: true })
  activo!: boolean;
}

@Entity('canjes')
@Unique('UQ_canjes_premio_whatsapp', ['premioId', 'whatsapp'])
export class CanjeEntity extends BaseEntity {
  @Column({ name: 'premio_id', type: 'uuid' })
  premioId!: string;

  @Index('IDX_canjes_codigo', { unique: true })
  @Column()
  codigo!: string;

  @Column()
  whatsapp!: string;

  @Column({ default: false })
  entregado!: boolean;
}
