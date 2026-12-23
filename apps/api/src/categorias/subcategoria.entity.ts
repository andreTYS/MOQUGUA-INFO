import { Column, Entity, ManyToOne, PrimaryColumn } from 'typeorm';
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
  categoria!: CategoriaEntity;
}
