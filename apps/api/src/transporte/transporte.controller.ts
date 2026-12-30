import { BadRequestException, Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Put, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsBoolean, IsIn, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { Repository } from 'typeorm';
import { TAXONOMIA_TERRITORIAL } from '@moqugua/shared';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { LineaEntity } from './linea.entity.js';

class LineaDto {
  @IsString() @MinLength(2) @MaxLength(60)
  nombre!: string;

  @Matches(/^#[0-9a-fA-F]{6}$/)
  color!: string;

  @IsIn(TAXONOMIA_TERRITORIAL.map((p) => p.slug))
  provinciaSlug!: string;

  @IsOptional() @IsString() @MaxLength(30)
  pasaje?: string;

  @IsOptional() @IsString() @MaxLength(60)
  horario?: string;

  @IsBoolean()
  idaYVuelta!: boolean;

  @IsArray() @ArrayMinSize(2) @ArrayMaxSize(800)
  recorrido!: [number, number][];
}

// Pares [latitud, longitud] dentro del sur del Perú.
function validar(recorrido: unknown[]) {
  const bien = recorrido.every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) && p[0] > -19 && p[0] < -15 && p[1] > -73 && p[1] < -69);
  if (!bien) throw new BadRequestException('El recorrido tiene puntos fuera de la región');
}

@ApiTags('transporte')
@Controller()
export class TransporteController {
  constructor(@InjectRepository(LineaEntity) private readonly lineas: Repository<LineaEntity>) {}

  @Get('transporte/lineas')
  listar() {
    return this.lineas.find({ order: { nombre: 'ASC' } });
  }

  @Post('admin/lineas')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async crear(@Body() dto: LineaDto) {
    validar(dto.recorrido);
    await this.lineas.save(this.lineas.create(dto));
  }

  @Put('admin/lineas/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async editar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: LineaDto) {
    validar(dto.recorrido);
    await this.lineas.save({ ...dto, pasaje: dto.pasaje || null, horario: dto.horario || null, id });
  }

  @Delete('admin/lineas/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('super_admin', 'operador')
  async borrar(@Param('id', ParseUUIDPipe) id: string) {
    await this.lineas.delete(id);
  }
}
