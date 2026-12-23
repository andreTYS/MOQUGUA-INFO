import { IsBoolean, IsIn, IsOptional, IsString } from 'class-validator';
import type { CanalConsentimiento } from '@moqugua/shared';

export class RegistrarConsentimientoDto {
  @IsString()
  usuarioId!: string;

  @IsIn(['terminos_y_condiciones', 'politica_de_privacidad', 'marketing_comercial'])
  tipoDocumento!: 'terminos_y_condiciones' | 'politica_de_privacidad' | 'marketing_comercial';

  @IsOptional()
  @IsIn(['email', 'whatsapp', 'sms'])
  canal?: CanalConsentimiento;

  @IsBoolean()
  aceptado!: boolean;
}
