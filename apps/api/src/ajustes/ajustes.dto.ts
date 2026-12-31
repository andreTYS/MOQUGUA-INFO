import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsBoolean, IsInt, IsNumber, IsString, Max, MaxLength, Min, MinLength, ValidateNested } from 'class-validator';

class ReglasPlanDto {
  @IsNumber() @Min(0) @Max(100_000) precioMes!: number;
  @IsInt() @Min(1) @Max(20) fotos!: number;
  @IsBoolean() destacado!: boolean;
  @IsBoolean() cupones!: boolean;
  @IsBoolean() reservas!: boolean;
}

class PlanesDtoInterno {
  @ValidateNested() @Type(() => ReglasPlanDto) basico!: ReglasPlanDto;
  @ValidateNested() @Type(() => ReglasPlanDto) profesional!: ReglasPlanDto;
  @ValidateNested() @Type(() => ReglasPlanDto) premium!: ReglasPlanDto;
}

export class AjustePlanesDto {
  @IsString() @MaxLength(20) yape!: string;
  @IsString() @MaxLength(80) cuenta!: string;
  @IsString() @MaxLength(100) titular!: string;
  @ValidateNested() @Type(() => PlanesDtoInterno) planes!: PlanesDtoInterno;
}

class PremioAzarDto {
  @IsString() @MinLength(1) @MaxLength(30) texto!: string;
  @IsInt() @Min(0) @Max(10_000) puntos!: number;
  @IsInt() @Min(1) @Max(1000) peso!: number;
}

export class AjustePuntosDto {
  @IsInt() @Min(0) @Max(10_000) registro!: number;
  @IsInt() @Min(0) @Max(1000) porAcierto!: number;
  @IsInt() @Min(0) @Max(10_000) bonoPerfecta!: number;
  @IsInt() @Min(0) @Max(50) triviasDia!: number;
  @IsInt() @Min(0) @Max(50) girosDia!: number;
  @ArrayMinSize(2) @ArrayMaxSize(8) @ValidateNested({ each: true }) @Type(() => PremioAzarDto) ruleta!: PremioAzarDto[];
  @IsInt() @Min(0) @Max(50) raspaDia!: number;
  @IsInt() @Min(0) @Max(10_000) raspaCosto!: number;
  @ArrayMinSize(2) @ArrayMaxSize(8) @ValidateNested({ each: true }) @Type(() => PremioAzarDto) raspa!: PremioAzarDto[];
}
