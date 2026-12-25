import { ArrayMaxSize, IsArray, IsBoolean, IsInt, IsOptional, Matches, Max, Min } from 'class-validator';

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

export class HorarioDto {
  @IsOptional() @IsBoolean()
  veinticuatro?: boolean;

  @IsArray() @ArrayMaxSize(7) @IsInt({ each: true }) @Min(0, { each: true }) @Max(6, { each: true })
  dias!: number[];

  @IsOptional() @Matches(HORA)
  abre?: string;

  @IsOptional() @Matches(HORA)
  cierra?: string;
}
