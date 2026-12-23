import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';
import type { ModoExperiencia, RolUsuario } from '@moqugua/shared';

@Entity('usuarios')
export class UsuarioEntity extends BaseEntity {
  @Column({ nullable: true })
  nombre?: string;

  @Index({ unique: true, where: 'correo IS NOT NULL' })
  @Column({ nullable: true })
  correo?: string;

  @Index({ unique: true, where: 'telefono_whatsapp IS NOT NULL' })
  @Column({ name: 'telefono_whatsapp', nullable: true })
  telefonoWhatsapp?: string;

  @Column({ name: 'password_hash', nullable: true, select: false })
  passwordHash?: string;

  @Column({ name: 'distrito_residencia_slug', nullable: true })
  distritoResidenciaSlug?: string;

  @Column({ default: 'local' })
  rol!: RolUsuario;

  @Column({ name: 'modo_preferido', nullable: true })
  modoPreferido?: ModoExperiencia;
}
