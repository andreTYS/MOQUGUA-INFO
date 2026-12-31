import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsEmail()
  correo!: string;

  @IsString()
  @MinLength(6)
  password!: string;

  @IsOptional()
  @IsString()
  codigo?: string;
}

export class ClaveEquipoDto {
  @IsString()
  actual!: string;

  @IsString()
  @MinLength(10, { message: 'La clave debe tener 10 caracteres o más' })
  nueva!: string;
}

export class CodigoDto {
  @IsString()
  codigo!: string;
}
