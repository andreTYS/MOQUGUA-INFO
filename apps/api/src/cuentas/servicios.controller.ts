import { BadRequestException, Body, ConflictException, Controller, Ip, Post } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { Equals, IsBoolean, IsOptional, IsString, Matches, MaxLength, MinLength, ValidateNested } from 'class-validator';
import { Repository } from 'typeorm';
import { CATEGORIAS_PRINCIPALES, TAXONOMIA_TERRITORIAL, correoDeWhatsapp } from '@moqugua/shared';
import { PuntoDto } from './cuentas.dto.js';
import { aGeoJson, limitador } from '../common/util.js';
import { ConsentimientosService } from '../consentimientos/consentimientos.service.js';
import { ProveedorEntity } from '../proveedores/proveedor.entity.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';

export class AltaServicioDto {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  nombre!: string;

  @Matches(/^9\d{8}$/, { message: 'Escribe un WhatsApp de 9 dígitos que empiece en 9' })
  whatsapp!: string;

  @IsString()
  @MinLength(6, { message: 'La clave debe tener 6 caracteres o más' })
  @MaxLength(72)
  clave!: string;

  @IsString()
  subcategoriaSlug!: string;

  @IsString()
  distritoSlug!: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  descripcion?: string;

  // Dónde atiende, para que salga en el mapa.
  @IsOptional()
  @ValidateNested()
  @Type(() => PuntoDto)
  punto?: PuntoDto;

  @Equals(true, { message: 'Debes aceptar las condiciones y la privacidad' })
  acepta!: boolean;

  @IsOptional()
  @IsBoolean()
  marketing?: boolean;
}

// Alta rápida de quien ofrece un servicio: cuenta y ficha en un paso.
@ApiTags('cuentas')
@Controller('servicios')
export class ServiciosController {
  private readonly freno = limitador(5, 86_400_000);

  constructor(
    @InjectRepository(ProveedorEntity) private readonly proveedores: Repository<ProveedorEntity>,
    private readonly usuarios: UsuariosService,
    private readonly consentimientos: ConsentimientosService,
  ) {}

  @Post('registro')
  async registrar(@Body() dto: AltaServicioDto, @Ip() ip: string) {
    const categoria = CATEGORIAS_PRINCIPALES.find((c) => c.subcategorias.some((s) => s.slug === dto.subcategoriaSlug));
    const provincia = TAXONOMIA_TERRITORIAL.find((p) => p.distritos.some((d) => d.slug === dto.distritoSlug));
    if (!categoria || !provincia) throw new BadRequestException('Servicio o distrito no válido');
    this.freno(ip);
    const correo = correoDeWhatsapp(dto.whatsapp);
    if (await this.usuarios.findByCorreo(correo)) throw new ConflictException('Ese número ya tiene cuenta: ingresa con él');
    const u = await this.usuarios.crear({ nombre: dto.nombre.trim(), correo, password: dto.clave, rol: 'proveedor' });
    // La ficha queda pendiente: no sale en el directorio hasta que el equipo la apruebe.
    const p = await this.proveedores.save(
      this.proveedores.create({
        razonSocialONombre: dto.nombre.trim(),
        categoriaSlug: categoria.slug,
        subcategoriaSlug: dto.subcategoriaSlug,
        provinciaSlug: provincia.slug,
        distritoSlug: dto.distritoSlug,
        descripcion: dto.descripcion?.trim() || undefined,
        contacto: { whatsapp: dto.whatsapp },
        usuarioId: u.id,
        ubicacion: dto.punto && (aGeoJson(dto.punto) as unknown as string),
      }),
    );
    const usuarioId = `proveedor:${p.id}`;
    await this.consentimientos.registrar({ usuarioId, tipoDocumento: 'politica_de_privacidad', aceptado: true, ip });
    await this.consentimientos.registrar({ usuarioId, tipoDocumento: 'terminos_y_condiciones', aceptado: true, ip });
    await this.consentimientos.registrar({ usuarioId, tipoDocumento: 'marketing_comercial', canal: 'whatsapp', aceptado: dto.marketing === true, ip });
    return { recibido: true };
  }
}
