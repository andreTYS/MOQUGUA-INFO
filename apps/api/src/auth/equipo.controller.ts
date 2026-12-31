import { BadRequestException, Body, ConflictException, Controller, Delete, Get, NotFoundException, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiTags } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { In, Repository } from 'typeorm';
import { UsuarioEntity } from '../usuarios/usuario.entity.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { RolesGuard } from './roles.guard.js';
import { Roles } from './roles.decorator.js';

const EQUIPO = ['super_admin', 'operador', 'editor', 'finanzas'] as const;
type Rol = (typeof EQUIPO)[number];
type Peticion = { user: { userId: string } };

export class CrearMiembroDto {
  @IsString() @MinLength(2) @MaxLength(60) nombre!: string;
  @IsEmail() correo!: string;
  @IsIn(EQUIPO) rol!: Rol;
  @IsString() @MinLength(10, { message: 'La clave debe tener 10 caracteres o más' }) @MaxLength(72) clave!: string;
}

export class CambiarMiembroDto {
  @IsOptional() @IsIn(EQUIPO) rol?: Rol;
  @IsOptional() @IsString() @MinLength(10, { message: 'La clave debe tener 10 caracteres o más' }) @MaxLength(72) clave?: string;
  // Para quien perdió el celular con el que genera los códigos.
  @IsOptional() @IsBoolean() quitar2fa?: boolean;
}

// Cuentas del equipo: solo las maneja un super_admin.
@ApiTags('equipo')
@Controller('admin/usuarios')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('super_admin')
export class EquipoController {
  constructor(
    @InjectRepository(UsuarioEntity) private readonly repo: Repository<UsuarioEntity>,
    private readonly usuarios: UsuariosService,
  ) {}

  @Get()
  async listar(@Req() req: Peticion) {
    const lista = await this.repo.find({ where: { rol: In([...EQUIPO]) }, order: { creadoEn: 'ASC' } });
    return lista.map(({ id, nombre, correo, rol, totpActivo }) => ({ id, nombre, correo, rol, totpActivo, yo: id === req.user.userId }));
  }

  @Post()
  async crear(@Body() dto: CrearMiembroDto) {
    if (await this.usuarios.findByCorreo(dto.correo)) throw new ConflictException('Ese correo ya tiene una cuenta');
    await this.usuarios.crear({ nombre: dto.nombre.trim(), correo: dto.correo, password: dto.clave, rol: dto.rol });
  }

  // Nadie se cambia a sí mismo: así siempre queda al menos un super_admin.
  private async otro(id: string, yo: string) {
    if (id === yo) throw new BadRequestException('Tu propia cuenta se cambia en Seguridad');
    const u = await this.repo.findOneBy({ id, rol: In([...EQUIPO]) });
    if (!u) throw new NotFoundException('Usuario no encontrado');
    return u;
  }

  @Patch(':id')
  async cambiar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CambiarMiembroDto, @Req() req: Peticion) {
    await this.otro(id, req.user.userId);
    if (dto.rol) await this.repo.update(id, { rol: dto.rol });
    if (dto.clave) await this.usuarios.cambiarClave(id, dto.clave);
    if (dto.quitar2fa) await this.usuarios.guardarTotp(id, null, false);
  }

  @Delete(':id')
  async borrar(@Param('id', ParseUUIDPipe) id: string, @Req() req: Peticion) {
    await this.otro(id, req.user.userId);
    await this.repo.delete(id);
  }
}
