import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { HubCulturalService } from './hub-cultural.service.js';
import { ClimaService } from './clima.service.js';
import type { TipoArticulo } from './articulo.entity.js';

@ApiTags('hub-cultural')
@Controller()
export class HubCulturalController {
  constructor(
    private readonly hub: HubCulturalService,
    private readonly clima: ClimaService,
  ) {}

  @Get('articulos')
  buscar(
    @Query('tipo') tipo?: TipoArticulo,
    @Query('provinciaSlug') provinciaSlug?: string,
    @Query('distritoSlug') distritoSlug?: string,
  ) {
    return this.hub.buscarArticulos({ tipo, provinciaSlug, distritoSlug });
  }

  @Get('articulos/eventos/proximos')
  proximosEventos() {
    return this.hub.proximosEventos();
  }

  @Get('articulos/:slug')
  async porSlug(@Param('slug') slug: string) {
    const articulo = await this.hub.buscarArticuloPorSlug(slug);
    if (!articulo) throw new NotFoundException('Artículo no encontrado');
    return articulo;
  }

  @Get('emergencias/:provinciaSlug')
  emergencias(@Param('provinciaSlug') provinciaSlug: string) {
    return this.hub.emergenciasPorProvincia(provinciaSlug);
  }

  @Get('clima/:distritoSlug')
  climaPorDistrito(
    @Param('distritoSlug') distritoSlug: string,
    @Query('lat') lat: string,
    @Query('lon') lon: string,
  ) {
    return this.clima.obtenerClimaPorDistrito(distritoSlug, Number(lat), Number(lon));
  }
}
