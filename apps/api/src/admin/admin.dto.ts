import { IsBoolean, IsDateString, IsIn, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class ActualizarProveedorDto {
  @IsOptional()
  @IsIn(['pendiente', 'aprobado', 'rechazado', 'suspendido'])
  estadoModeracion?: 'pendiente' | 'aprobado' | 'rechazado' | 'suspendido';

  @IsOptional()
  @IsBoolean()
  selloVerificado?: boolean;
}

export class ArticuloDto {
  @IsString()
  @MinLength(3)
  @MaxLength(160)
  titulo!: string;

  @IsIn(['historia', 'geografia', 'noticia', 'dato_curioso', 'evento'])
  tipo!: 'historia' | 'geografia' | 'noticia' | 'dato_curioso' | 'evento';

  @IsString()
  @MinLength(10)
  contenido!: string;

  @IsOptional()
  @IsString()
  provinciaSlug?: string;

  @IsOptional()
  @IsString()
  distritoSlug?: string;

  @IsOptional()
  @IsDateString()
  fechaEvento?: string;

  @IsBoolean()
  publicado!: boolean;
}

export class ContactoDto {
  @IsString()
  @MinLength(3)
  nombre!: string;

  @IsIn(['serenazgo', 'policia', 'bomberos', 'hospital', 'posta', 'farmacia_de_turno', 'otro'])
  categoria!: 'serenazgo' | 'policia' | 'bomberos' | 'hospital' | 'posta' | 'farmacia_de_turno' | 'otro';

  @Matches(/^[0-9+()\-\s]{3,20}$/, { message: 'Teléfono no válido' })
  telefono!: string;

  @IsString()
  provinciaSlug!: string;
}

export class ModerarResenaDto {
  @IsIn(['aprobado', 'rechazado'])
  estado!: 'aprobado' | 'rechazado';
}
