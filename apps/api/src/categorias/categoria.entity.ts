import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm';
import { SubcategoriaEntity } from './subcategoria.entity.js';

@Entity('categorias')
export class CategoriaEntity {
  @PrimaryColumn()
  slug!: string;

  @Column()
  nombre!: string;

  @OneToMany(() => SubcategoriaEntity, (sub) => sub.categoria)
  subcategorias!: SubcategoriaEntity[];
}
