import { Type } from 'class-transformer';
import {
  IsArray,
  IsLatitude,
  IsLongitude,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import type { CanalContacto, MetodoPago } from '@moqugua/shared';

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
  @IsArray()
  galeriaUrls?: string[];

  @IsOptional()
  @IsString()
  horariosAtencion?: string;

  @IsOptional()
  @IsArray()
  metodosPagoAceptados?: MetodoPago[];

  @IsOptional()
  @IsObject()
  contacto?: CanalContacto;
}
