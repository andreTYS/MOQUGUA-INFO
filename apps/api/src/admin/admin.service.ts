import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProveedorEntity } from '../proveedores/proveedor.entity.js';
import { ArticuloEntity } from '../hub-cultural/articulo.entity.js';
import { ContactoEmergenciaEntity } from '../hub-cultural/contacto-emergencia.entity.js';
import { ResenaEntity } from '../proveedores/resena.entity.js';
import type { ActualizarProveedorDto, ArticuloDto, ContactoDto } from './admin.dto.js';

const slugify = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(ProveedorEntity) private readonly proveedores: Repository<ProveedorEntity>,
    @InjectRepository(ArticuloEntity) private readonly articulos: Repository<ArticuloEntity>,
    @InjectRepository(ContactoEmergenciaEntity) private readonly contactos: Repository<ContactoEmergenciaEntity>,
    @InjectRepository(ResenaEntity) private readonly resenas: Repository<ResenaEntity>,
  ) {}

  async resumen() {
    const porEstado = (estadoModeracion: ProveedorEntity['estadoModeracion']) =>
      this.proveedores.count({ where: { estadoModeracion } });
    const [pendientes, aprobados, rechazados, suspendidos, articulos, totales] = await Promise.all([
      porEstado('pendiente'),
      porEstado('aprobado'),
      porEstado('rechazado'),
      porEstado('suspendido'),
      this.articulos.count(),
      this.proveedores
        .createQueryBuilder('p')
        .select('COALESCE(SUM(p.clicsWhatsapp), 0)', 'clics')
        .addSelect('COALESCE(SUM(p.visitasPerfil), 0)', 'visitas')
        .getRawOne<{ clics: string; visitas: string }>(),
    ]);
    return {
      pendientes,
      aprobados,
      rechazados,
      suspendidos,
      articulos,
      clicsWhatsapp: Number(totales?.clics ?? 0),
      visitas: Number(totales?.visitas ?? 0),
    };
  }

  listarProveedores(estado: ProveedorEntity['estadoModeracion']) {
    return this.proveedores.find({ where: { estadoModeracion: estado }, order: { creadoEn: 'DESC' }, take: 200 });
  }

  async actualizarProveedor(id: string, cambios: ActualizarProveedorDto) {
    const proveedor = await this.proveedores.findOne({ where: { id } });
    if (!proveedor) throw new NotFoundException('Proveedor no encontrado');
    if (cambios.estadoModeracion) proveedor.estadoModeracion = cambios.estadoModeracion;
    if (cambios.selloVerificado !== undefined) proveedor.selloVerificado = cambios.selloVerificado;
    return this.proveedores.save(proveedor);
  }

  listarArticulos() {
    return this.articulos.find({ order: { creadoEn: 'DESC' } });
  }

  async articulo(id: string) {
    const articulo = await this.articulos.findOne({ where: { id } });
    if (!articulo) throw new NotFoundException('Artículo no encontrado');
    return articulo;
  }

  async crearArticulo(dto: ArticuloDto) {
    const base = slugify(dto.titulo) || 'articulo';
    let slug = base;
    for (let n = 2; await this.articulos.exists({ where: { slug } }); n++) slug = `${base}-${n}`;
    return this.articulos.save(this.articulos.create({ ...dto, slug, fechaEvento: dto.fechaEvento ? new Date(dto.fechaEvento) : undefined }));
  }

  // El slug no cambia al editar, para no romper enlaces ya compartidos.
  async actualizarArticulo(id: string, dto: ArticuloDto) {
    const articulo = await this.articulo(id);
    Object.assign(articulo, dto, {
      fechaEvento: dto.fechaEvento ?? null,
      provinciaSlug: dto.provinciaSlug ?? null,
      distritoSlug: dto.distritoSlug ?? null,
    });
    return this.articulos.save(articulo);
  }

  async listarResenas() {
    const lista = await this.resenas.find({ where: { estado: 'pendiente' }, order: { creadoEn: 'ASC' }, take: 200 });
    return Promise.all(
      lista.map(async (r) => ({
        ...r,
        negocio: (await this.proveedores.findOne({ where: { id: r.proveedorId } }))?.razonSocialONombre ?? '—',
      })),
    );
  }

  async moderarResena(id: string, estado: 'aprobado' | 'rechazado') {
    await this.resenas.update(id, { estado });
  }

  listarContactos() {
    return this.contactos.find({ order: { provinciaSlug: 'ASC', categoria: 'ASC' } });
  }

  crearContacto(dto: ContactoDto) {
    return this.contactos.save(this.contactos.create(dto));
  }

  async borrarContacto(id: string) {
    await this.contactos.delete(id);
  }
}
