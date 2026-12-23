import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CATEGORIAS_PRINCIPALES } from '@moqugua/shared';
import { CategoriaEntity } from './categoria.entity.js';
import { SubcategoriaEntity } from './subcategoria.entity.js';

@Injectable()
export class CategoriasService implements OnModuleInit {
  private readonly logger = new Logger(CategoriasService.name);

  constructor(
    @InjectRepository(CategoriaEntity) private readonly categorias: Repository<CategoriaEntity>,
    @InjectRepository(SubcategoriaEntity) private readonly subcategorias: Repository<SubcategoriaEntity>,
  ) {}

  async onModuleInit() {
    const total = await this.categorias.count();
    if (total > 0) return;

    this.logger.log('Sembrando taxonomía de categorías (PRD secc. 4.2)...');
    for (const categoria of CATEGORIAS_PRINCIPALES) {
      await this.categorias.save(this.categorias.create({ slug: categoria.slug, nombre: categoria.nombre }));
      for (const sub of categoria.subcategorias) {
        await this.subcategorias.save(
          this.subcategorias.create({ slug: sub.slug, nombre: sub.nombre, categoriaSlug: categoria.slug }),
        );
      }
    }
    this.logger.log('Taxonomía de categorías sembrada.');
  }

  findAll() {
    return this.categorias.find({ relations: { subcategorias: true } });
  }
}
