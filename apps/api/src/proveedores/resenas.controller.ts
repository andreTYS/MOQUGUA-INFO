import { Body, Controller, Get, HttpException, Ip, NotFoundException, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiTags } from '@nestjs/swagger';
import { Equals, IsInt, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { Repository } from 'typeorm';
import { ProveedorEntity } from './proveedor.entity.js';
import { ResenaEntity } from './resena.entity.js';

export class CrearResenaDto {
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  nombre!: string;

  @IsInt()
  @Min(1)
  @Max(5)
  estrellas!: number;

  @IsString()
  @MinLength(5)
  @MaxLength(600)
  comentario!: string;

  @Equals(true, { message: 'Debes aceptar la política de privacidad' })
  aceptaPrivacidad!: boolean;
}

@ApiTags('resenas')
@Controller('proveedores/:id/resenas')
export class ResenasController {
  // Freno simple contra spam: 5 reseñas por IP cada hora (en memoria).
  private readonly envios = new Map<string, number[]>();

  constructor(
    @InjectRepository(ResenaEntity) private readonly resenas: Repository<ResenaEntity>,
    @InjectRepository(ProveedorEntity) private readonly proveedores: Repository<ProveedorEntity>,
  ) {}

  @Get()
  async listar(@Param('id', ParseUUIDPipe) id: string) {
    const lista = await this.resenas.find({
      where: { proveedorId: id, estado: 'aprobado' },
      order: { creadoEn: 'DESC' },
      take: 50,
    });
    return lista.map(({ id, nombre, estrellas, comentario, respuesta, creadoEn }) => ({ id, nombre, estrellas, comentario, respuesta, creadoEn }));
  }

  @Post()
  async crear(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CrearResenaDto, @Ip() ip: string) {
    const recientes = (this.envios.get(ip) ?? []).filter((t) => Date.now() - t < 3_600_000);
    if (recientes.length >= 5) throw new HttpException('Demasiadas reseñas; intenta más tarde', 429);
    const existe = await this.proveedores.exists({ where: { id, estadoModeracion: 'aprobado' } });
    if (!existe) throw new NotFoundException('Proveedor no encontrado');
    this.envios.set(ip, [...recientes, Date.now()]);
    await this.resenas.save(
      this.resenas.create({ proveedorId: id, nombre: dto.nombre, estrellas: dto.estrellas, comentario: dto.comentario }),
    );
    return { recibido: true };
  }
}
