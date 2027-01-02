import { Controller, Get, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiTags } from '@nestjs/swagger';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { ConsentimientoEntity } from '../consentimientos/consentimiento.entity.js';
import { ProveedorEntity } from '../proveedores/proveedor.entity.js';
import { UsuarioEntity } from '../usuarios/usuario.entity.js';
import { AuditoriaEntity } from './auditoria.entity.js';

@ApiTags('crm')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CrmController {
  constructor(
    @InjectRepository(ProveedorEntity) private readonly proveedores: Repository<ProveedorEntity>,
    @InjectRepository(ConsentimientoEntity) private readonly consentimientos: Repository<ConsentimientoEntity>,
    @InjectRepository(UsuarioEntity) private readonly usuarios: Repository<UsuarioEntity>,
    @InjectRepository(AuditoriaEntity) private readonly auditoria: Repository<AuditoriaEntity>,
  ) {}

  // Datos personales: solo quien administra o atiende.
  @Get('crm/negocios')
  @Roles('super_admin', 'operador')
  async negocios() {
    const [lista, aceptados, usuarios] = await Promise.all([
      this.proveedores.find({ order: { creadoEn: 'ASC' } }),
      this.consentimientos.find({ where: { tipoDocumento: 'marketing_comercial', aceptado: true } }),
      this.usuarios.find({ where: { rol: 'proveedor' } }),
    ]);
    const conPermiso = new Set(aceptados.map((c) => c.usuarioId));
    const correos = new Map(usuarios.map((u) => [u.id, u.correo]));
    return lista.map((p) => ({
      nombre: p.razonSocialONombre,
      categoria: p.subcategoriaSlug ?? p.categoriaSlug,
      provincia: p.provinciaSlug,
      distrito: p.distritoSlug,
      whatsapp: p.contacto?.whatsapp ?? '',
      telefono: p.contacto?.telefono ?? '',
      correo: (p.usuarioId && correos.get(p.usuarioId)) || '',
      estado: p.estadoModeracion,
      visitas: p.visitasPerfil,
      clics_whatsapp: p.clicsWhatsapp,
      acepta_publicidad: conPermiso.has(`proveedor:${p.id}`) ? 'si' : 'no',
      registrado: p.creadoEn.toISOString().slice(0, 10),
    }));
  }

  @Get('crm/clientes')
  @Roles('super_admin', 'operador')
  async clientes() {
    // Quienes tienen cuenta de puntos.
    const lista = await this.usuarios.find({ where: { rol: 'local' }, order: { creadoEn: 'ASC' } });
    const aceptados = await this.consentimientos.find({ where: { tipoDocumento: 'marketing_comercial', aceptado: true } });
    const conPermiso = new Set(aceptados.map((c) => c.usuarioId));
    return lista.map((u) => ({
      nombre: u.nombre ?? '',
      whatsapp: u.telefonoWhatsapp ?? u.correo?.split('@')[0] ?? '',
      acepta_publicidad: conPermiso.has(u.id) || conPermiso.has(`jugador:${u.id}`) ? 'si' : 'no',
      registrado: u.creadoEn.toISOString().slice(0, 10),
    }));
  }

  @Get('auditoria')
  @Roles('super_admin')
  async registro() {
    const lista = await this.auditoria.find({ order: { creadoEn: 'DESC' }, take: 200 });
    const usuarios = await this.usuarios.find();
    const correos = new Map(usuarios.map((u) => [u.id, u.correo]));
    return lista.map((a) => ({ ...a, correo: correos.get(a.usuarioId) ?? a.usuarioId }));
  }
}
