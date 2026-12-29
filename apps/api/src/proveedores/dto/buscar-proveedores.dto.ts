import { Type } from 'class-transformer';
import { IsLatitude, IsLongitude, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export class BuscarProveedoresDto {
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @IsString()
  abierto?: string;

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @Max(5)
  calificacion?: number;

  @IsOptional()
  @IsString()
  provinciaSlug?: string;

  @IsOptional()
  @IsString()
  distritoSlug?: string;

  @IsOptional()
  @IsString()
  categoriaSlug?: string;

  @IsOptional()
  @IsString()
  subcategoriaSlug?: string;

  // "Cerca de mí" (PRD secc. 4.1): centro + radio en km, resuelto con
  // ST_DWithin sobre la columna geography.
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  lat?: number;

  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  lng?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.1)
  @Max(100)
  radioKm?: number = 10;

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  pagina?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @Max(200)
  porPagina?: number = 20;
}
