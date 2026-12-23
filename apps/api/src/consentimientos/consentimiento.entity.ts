import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';
import type { CanalConsentimiento } from '@moqugua/shared';

// Registro granular de consentimientos — Ley N° 29733 (Perú), PRD secc. 4.7.
@Entity('registros_consentimiento')
export class ConsentimientoEntity extends BaseEntity {
  @Index()
  @Column({ name: 'usuario_id' })
  usuarioId!: string;

  @Column({ name: 'tipo_documento' })
  tipoDocumento!: 'terminos_y_condiciones' | 'politica_de_privacidad' | 'marketing_comercial';

  @Column({ nullable: true })
  canal?: CanalConsentimiento;

  @Column()
  aceptado!: boolean;

  @Column()
  ip!: string;
}
