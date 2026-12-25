import { ArrayMaxSize, IsArray, IsEmail, IsIn, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import type { MetodoPago } from '@moqugua/shared';

// Lo único que el dueño puede cambiar. Nombre, categoría, estado y sello no.
export class EditarNegocioDto {
  @IsOptional() @IsString() @MaxLength(800)
  descripcion?: string;

  @IsOptional() @IsString() @MaxLength(120)
  horariosAtencion?: string;

  @IsOptional() @IsString() @MaxLength(160)
  direccionReferencial?: string;

  @IsOptional() @IsArray() @ArrayMaxSize(5) @IsIn(['efectivo', 'yape', 'plin', 'tarjeta', 'transferencia'], { each: true })
  metodosPagoAceptados?: MetodoPago[];

  @IsOptional() @Matches(/^$|^[0-9+()\-\s]{6,20}$/)
  whatsapp?: string;

  @IsOptional() @Matches(/^$|^[0-9+()\-\s]{6,20}$/)
  telefono?: string;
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
