import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ArticuloEntity, TipoArticulo } from './articulo.entity.js';
import { ContactoEmergenciaEntity } from './contacto-emergencia.entity.js';

@Injectable()
export class HubCulturalService {
  constructor(
    @InjectRepository(ArticuloEntity) private readonly articulos: Repository<ArticuloEntity>,
    @InjectRepository(ContactoEmergenciaEntity)
    private readonly emergencias: Repository<ContactoEmergenciaEntity>,
  ) {}

  buscarArticulos(filtros: { tipo?: TipoArticulo; provinciaSlug?: string; distritoSlug?: string }) {
    // TypeORM rechaza valores undefined en where: se envían solo los filtros presentes.
    const presentes = Object.fromEntries(Object.entries(filtros).filter(([, valor]) => valor));
    return this.articulos.find({
      where: { publicado: true, ...presentes },
      order: { creadoEn: 'DESC' },
    });
  }

  buscarArticuloPorSlug(slug: string) {
    return this.articulos.findOne({ where: { slug, publicado: true } });
  }

  // Calendario de festividades y eventos (PRD secc. 4.5): próximos eventos.
  proximosEventos() {
    return this.articulos
      .createQueryBuilder('a')
      .where('a.tipo = :tipo', { tipo: 'evento' })
      .andWhere('a.publicado = true')
      .andWhere('a.fechaEvento >= :hoy', { hoy: new Date() })
      .orderBy('a.fechaEvento', 'ASC')
      .getMany();
  }

  emergenciasPorProvincia(provinciaSlug: string) {
    return this.emergencias.find({ where: { provinciaSlug }, order: { categoria: 'ASC' } });
  }
}
