import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { ahoraEnPeru, normalizar, subcategoriasDeBusqueda } from '@moqugua/shared';
import { ProveedorEntity } from './proveedor.entity.js';
import { CrearProveedorDto } from './dto/crear-proveedor.dto.js';
import { BuscarProveedoresDto } from './dto/buscar-proveedores.dto.js';

@Injectable()
export class ProveedoresService {
  constructor(
    @InjectRepository(ProveedorEntity) private readonly repo: Repository<ProveedorEntity>,
  ) {}

  async crear(dto: CrearProveedorDto, usuarioId?: string) {
    const proveedor = this.repo.create({
      razonSocialONombre: dto.razonSocialONombre,
      rucODni: dto.rucODni,
      categoriaSlug: dto.categoriaSlug,
      subcategoriaSlug: dto.subcategoriaSlug,
      provinciaSlug: dto.provinciaSlug,
      distritoSlug: dto.distritoSlug,
      direccionReferencial: dto.direccionReferencial,
      descripcion: dto.descripcion,
      galeriaUrls: [],
      horariosAtencion: dto.horariosAtencion,
      horario: dto.horario,
      metodosPagoAceptados: dto.metodosPagoAceptados ?? [],
      contacto: dto.contacto ?? {},
      usuarioId,
      // Fase 1: registro gratuito. Queda pendiente de moderación/aprobación
      // antes de aparecer en el directorio público (PRD secc. 4.8).
      estadoModeracion: 'pendiente',
    });

    const guardado = await this.repo.save(proveedor);

    // La columna geography no acepta un valor literal vía repo.save();
    // se fija con una expresión SQL aparte a través del query builder.
    if (dto.coordenadas) {
      await this.repo
        .createQueryBuilder()
        .update(ProveedorEntity)
        .set({
          ubicacion: () =>
            `ST_SetSRID(ST_MakePoint(${dto.coordenadas!.lng}, ${dto.coordenadas!.lat}), 4326)`,
        })
        .where('id = :id', { id: guardado.id })
        .execute();
    }

    return guardado;
  }

  async buscar(filtros: BuscarProveedoresDto) {
    const qb = this.repo
      .createQueryBuilder('p')
      .where('p.estadoModeracion = :estado', { estado: 'aprobado' });

    if (filtros.q) {
      // Sin tildes ni mayúsculas; además, por el tipo de servicio aunque venga con errores.
      const plano = (columna: string) => `translate(lower(coalesce(${columna}, '')), 'áéíóúüñ', 'aeiouun')`;
      const texto = `%${normalizar(filtros.q).replace(/[\\%_]/g, '\\$&')}%`;
      const tipos = subcategoriasDeBusqueda(filtros.q);
      qb.andWhere(
        new Brackets((o) => {
          o.where(`${plano('p.razonSocialONombre')} LIKE :texto`, { texto })
            .orWhere(`${plano('p.descripcion')} LIKE :texto`)
            .orWhere(`${plano('p.servicios::text')} LIKE :texto`);
          if (tipos.length) o.orWhere('p.subcategoriaSlug IN (:...tipos)', { tipos });
        }),
      );
    }
    if (filtros.provinciaSlug) qb.andWhere('p.provinciaSlug = :prov', { prov: filtros.provinciaSlug });
    if (filtros.distritoSlug) qb.andWhere('p.distritoSlug = :dist', { dist: filtros.distritoSlug });
    if (filtros.categoriaSlug) qb.andWhere('p.categoriaSlug = :cat', { cat: filtros.categoriaSlug });
    if (filtros.subcategoriaSlug) qb.andWhere('p.subcategoriaSlug = :sub', { sub: filtros.subcategoriaSlug });

    if (filtros.calificacion) {
      qb.andWhere(
        `(SELECT avg(r.estrellas) FROM resenas r WHERE r.proveedor_id = p.id AND r.estado = 'aprobado') >= :calificacion`,
        { calificacion: filtros.calificacion },
      );
    }

    if (filtros.abierto === 'true') {
      const { dia, ayer, hora } = ahoraEnPeru();
      const incluye = (d: string) => `p.horario->'dias' @> to_jsonb(CAST(:${d} AS int))`;
      const abre = `p.horario->>'abre'`;
      const cierra = `p.horario->>'cierra'`;
      qb.andWhere(
        `(p.horario->>'veinticuatro' = 'true'
          OR (${abre} < ${cierra} AND ${incluye('dia')} AND ${abre} <= :hora AND :hora < ${cierra})
          OR (${abre} >= ${cierra} AND ((${incluye('dia')} AND ${abre} <= :hora) OR (${incluye('ayer')} AND :hora < ${cierra}))))`,
        { dia, ayer, hora },
      );
    }

    if (filtros.lat != null && filtros.lng != null) {
      const radioMetros = (filtros.radioKm ?? 10) * 1000;
      qb.andWhere('ST_DWithin(p.ubicacion, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326), :radio)', {
        lat: filtros.lat,
        lng: filtros.lng,
        radio: radioMetros,
      }).addSelect(
        'ST_Distance(p.ubicacion, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326))',
        'distancia_metros',
      );
      qb.orderBy('distancia_metros', 'ASC');
    } else {
      qb.orderBy('p.selloVerificado', 'DESC').addOrderBy('p.creadoEn', 'DESC');
    }

    const pagina = filtros.pagina ?? 1;
    const porPagina = filtros.porPagina ?? 20;
    qb.skip((pagina - 1) * porPagina).take(porPagina);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, pagina, porPagina };
  }

  // Cuántos negocios publicados hay en cada subcategoría.
  conteoPorSubcategoria() {
    return this.repo
      .createQueryBuilder('p')
      .select('p.categoriaSlug', 'categoria')
      .addSelect('p.subcategoriaSlug', 'subcategoria')
      .addSelect('COUNT(*)::int', 'total')
      .where('p.estadoModeracion = :estado', { estado: 'aprobado' })
      .groupBy('p.categoriaSlug')
      .addGroupBy('p.subcategoriaSlug')
      .getRawMany<{ categoria: string; subcategoria: string | null; total: number }>();
  }

  async buscarPorId(id: string) {
    const proveedor = await this.repo.findOne({ where: { id } });
    if (!proveedor) throw new NotFoundException('Proveedor no encontrado');
    return proveedor;
  }

  async registrarClicWhatsapp(id: string) {
    await this.repo.increment({ id }, 'clicsWhatsapp', 1);
  }

  async registrarVisita(id: string) {
    await this.repo.increment({ id }, 'visitasPerfil', 1);
  }

  // Panel admin (back-office): flujo de moderación de nuevos proveedores.
  async listarPendientes() {
    return this.repo.find({ where: { estadoModeracion: 'pendiente' }, order: { creadoEn: 'ASC' } });
  }

  async moderar(id: string, aprobar: boolean) {
    const proveedor = await this.buscarPorId(id);
    proveedor.estadoModeracion = aprobar ? 'aprobado' : 'rechazado';
    return this.repo.save(proveedor);
  }
}
