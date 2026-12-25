import { Type } from 'class-transformer';
import {
  Equals,
  IsArray,
  IsBoolean,
  IsEmail,
  MaxLength,
  MinLength,
  IsLatitude,
  IsLongitude,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import type { CanalContacto, MetodoPago } from '@moqugua/shared';

import { HorarioDto } from './horario.dto.js';

class CoordenadasDto {
  @IsLatitude()
  lat!: number;

  @IsLongitude()
  lng!: number;
}

export class CrearProveedorDto {
  @IsString()
  razonSocialONombre!: string;

  @IsOptional()
  @IsString()
  rucODni?: string;

  @IsString()
  categoriaSlug!: string;

  @IsOptional()
  @IsString()
  subcategoriaSlug?: string;

  @IsString()
  provinciaSlug!: string;

  @IsString()
  distritoSlug!: string;

  @IsOptional()
  @IsString()
  direccionReferencial?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => CoordenadasDto)
  coordenadas?: CoordenadasDto;

  @IsOptional()
  @IsString()
  descripcion?: string;

  @IsOptional()
  @IsString()
  horariosAtencion?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => HorarioDto)
  horario?: HorarioDto;

  @IsOptional()
  @IsArray()
  metodosPagoAceptados?: MetodoPago[];

  @IsOptional()
  @IsObject()
  contacto?: CanalContacto;

  // Cuenta opcional para editar la ficha y subir fotos después.
  @IsOptional()
  @IsEmail()
  correo?: string;

  @IsOptional()
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password?: string;

  // Ley N° 29733: sin aceptar la política de privacidad no hay registro.
  @Equals(true, { message: 'Debes aceptar la política de privacidad' })
  aceptaPrivacidad!: boolean;

  // Opt-in separado para comunicaciones comerciales.
  @IsOptional()
  @IsBoolean()
  aceptaMarketing?: boolean;
}
