import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';

// Directorio de emergencias y utilidad pública — PRD secc. 5
// (Serenazgo, Policía, Bomberos, Hospitales/Postas, farmacias de turno).
@Entity('contactos_emergencia')
export class ContactoEmergenciaEntity extends BaseEntity {
  @Column()
  nombre!: string;

  @Column()
  categoria!: 'serenazgo' | 'policia' | 'bomberos' | 'hospital' | 'posta' | 'farmacia_de_turno' | 'otro';

  @Column()
  telefono!: string;

  @Index()
  @Column({ name: 'provincia_slug' })
  provinciaSlug!: string;

  @Column({ name: 'distrito_slug', nullable: true })
  distritoSlug?: string;
}
