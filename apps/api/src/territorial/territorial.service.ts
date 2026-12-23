import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TAXONOMIA_TERRITORIAL } from '@moqugua/shared';
import { ProvinciaEntity } from './provincia.entity.js';
import { DistritoEntity } from './distrito.entity.js';

@Injectable()
export class TerritorialService implements OnModuleInit {
  private readonly logger = new Logger(TerritorialService.name);

  constructor(
    @InjectRepository(ProvinciaEntity) private readonly provincias: Repository<ProvinciaEntity>,
    @InjectRepository(DistritoEntity) private readonly distritos: Repository<DistritoEntity>,
  ) {}

  // Siembra la taxonomía territorial del PRD si la tabla está vacía.
  // Es idempotente: no duplica datos si ya existen.
  async onModuleInit() {
    const total = await this.provincias.count();
    if (total > 0) return;

    this.logger.log('Sembrando taxonomía territorial (3 provincias, 21 distritos)...');
    for (const provincia of TAXONOMIA_TERRITORIAL) {
      await this.provincias.save(
        this.provincias.create({
          slug: provincia.slug,
          nombre: provincia.nombre,
          centrosPobladosReferencia: provincia.centrosPobladosReferencia,
        }),
      );
      for (const distrito of provincia.distritos) {
        await this.distritos.save(
          this.distritos.create({
            slug: distrito.slug,
            nombre: distrito.nombre,
            provinciaSlug: provincia.slug,
          }),
        );
      }
    }
    this.logger.log('Taxonomía territorial sembrada.');
  }

  findAll() {
    return this.provincias.find({ relations: { distritos: true } });
  }

  findProvincia(slug: string) {
    return this.provincias.findOne({ where: { slug }, relations: { distritos: true } });
  }

  findDistrito(provinciaSlug: string, distritoSlug: string) {
    return this.distritos.findOne({
      where: { slug: distritoSlug, provinciaSlug },
      relations: { provincia: true },
    });
  }
}
