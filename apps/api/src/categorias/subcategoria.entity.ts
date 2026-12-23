import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn, type Relation } from 'typeorm';
import { CategoriaEntity } from './categoria.entity.js';

@Entity('subcategorias')
export class SubcategoriaEntity {
  @PrimaryColumn()
  slug!: string;

  @Column()
  nombre!: string;

  @Column({ name: 'categoria_slug' })
  categoriaSlug!: string;

  @ManyToOne(() => CategoriaEntity, (categoria) => categoria.subcategorias, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'categoria_slug' })
  categoria!: Relation<CategoriaEntity>;
}
