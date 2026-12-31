import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { UsuarioEntity } from './usuario.entity.js';

// Cambia junto con la clave: las sesiones abiertas con la anterior dejan de valer.
export const huella = (passwordHash?: string) => passwordHash?.slice(-12) ?? '';

@Injectable()
export class UsuariosService {
  constructor(@InjectRepository(UsuarioEntity) private readonly usuarios: Repository<UsuarioEntity>) {}

  findByCorreo(correo: string) {
    return this.usuarios
      .createQueryBuilder('u')
      .addSelect(['u.passwordHash', 'u.totpSecreto'])
      .where('LOWER(u.correo) = LOWER(:correo)', { correo })
      .getOne();
  }

  // Datos mínimos para validar una sesión.
  sesion(id: string) {
    return this.usuarios.findOne({ where: { id }, select: { id: true, rol: true, passwordHash: true } });
  }

  findById(id: string) {
    return this.usuarios.findOne({ where: { id } });
  }

  async crear(datos: { nombre?: string; correo?: string; password?: string; rol?: UsuarioEntity['rol'] }) {
    const passwordHash = datos.password ? await bcrypt.hash(datos.password, 10) : undefined;
    const usuario = this.usuarios.create({
      nombre: datos.nombre,
      correo: datos.correo?.trim().toLowerCase(),
      passwordHash,
      rol: datos.rol ?? 'local',
    });
    return this.usuarios.save(usuario);
  }

  async guardarTotp(id: string, totpSecreto: string | null, totpActivo: boolean) {
    await this.usuarios.update(id, { totpSecreto, totpActivo });
  }

  async cambiarClave(id: string, password: string) {
    await this.usuarios.update(id, { passwordHash: await bcrypt.hash(password, 10) });
  }

  async validarCredenciales(correo: string, password: string) {
    const usuario = await this.findByCorreo(correo);
    if (!usuario?.passwordHash) return null;
    const valido = await bcrypt.compare(password, usuario.passwordHash);
    return valido ? usuario : null;
  }
}
