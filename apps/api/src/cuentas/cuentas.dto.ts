import { ArrayMaxSize, IsArray, IsEmail, IsIn, IsOptional, IsString, Matches, MaxLength, MinLength, IsUrl, ValidateIf, ValidateNested, IsLatitude, IsLongitude } from 'class-validator';
import { Type } from 'class-transformer';
import { HorarioDto } from '../proveedores/dto/horario.dto.js';
import type { MetodoPago } from '@moqugua/shared';

export class ServicioDto {
  @IsString() @MinLength(1) @MaxLength(60)
  nombre!: string;

  @IsOptional() @IsString() @MaxLength(20)
  precio?: string;
}

const ENLACE = { protocols: ['http', 'https'], require_protocol: true };

export class RespuestaDto {
  @IsString() @MaxLength(600)
  respuesta!: string;
}

// Lo único que el dueño puede cambiar. Nombre, categoría, estado y sello no.
export class PuntoDto {
  @IsLatitude()
  lat!: number;

  @IsLongitude()
  lng!: number;
}

export class EditarNegocioDto {
  @IsOptional() @ValidateNested() @Type(() => PuntoDto)
  punto?: PuntoDto;

  @IsOptional() @IsString() @MaxLength(800)
  descripcion?: string;

  @IsOptional() @IsString() @MaxLength(120)
  horariosAtencion?: string;

  @IsOptional() @ValidateNested() @Type(() => HorarioDto)
  horario?: HorarioDto | null;

  @IsOptional() @IsArray() @ArrayMaxSize(15) @ValidateNested({ each: true }) @Type(() => ServicioDto)
  servicios?: ServicioDto[];

  @IsOptional() @IsString() @MaxLength(160)
  direccionReferencial?: string;

  @IsOptional() @IsArray() @ArrayMaxSize(5) @IsIn(['efectivo', 'yape', 'plin', 'tarjeta', 'transferencia'], { each: true })
  metodosPagoAceptados?: MetodoPago[];

  @IsOptional() @Matches(/^$|^[0-9+()\-\s]{6,20}$/)
  whatsapp?: string;

  @IsOptional() @Matches(/^$|^[0-9+()\-\s]{6,20}$/)
  telefono?: string;

  // Solo http(s): nunca enlaces "javascript:".
  @IsOptional() @ValidateIf((_, v) => v !== '') @IsUrl(ENLACE) @MaxLength(200)
  sitioWeb?: string;

  @IsOptional() @IsArray() @ArrayMaxSize(3) @IsUrl(ENLACE, { each: true }) @MaxLength(200, { each: true })
  redesSociales?: string[];
}

export class CambiarClaveDto {
  @IsString()
  actual!: string;

  @IsString() @MinLength(8) @MaxLength(72)
  nueva!: string;
}

export class DarAccesoDto {
  @IsEmail()
  correo!: string;
}
