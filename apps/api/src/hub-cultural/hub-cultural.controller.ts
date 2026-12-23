import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { HubCulturalService } from './hub-cultural.service.js';
import { ClimaService } from './clima.service.js';
import type { TipoArticulo } from './articulo.entity.js';

const ZONAS_CLIMA: Record<string, { lat: number; lon: number }> = {
  ilo: { lat: -17.64, lon: -71.34 },
  moquegua: { lat: -17.19, lon: -70.93 },
  omate: { lat: -16.67, lon: -70.97 },
};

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

  // Coordenadas fijas por zona (costa, valle, sierra): si vinieran del cliente,
  // cualquiera podría envenenar la caché de un distrito.
  @Get('clima/:distritoSlug')
  climaPorDistrito(@Param('distritoSlug') distritoSlug: string) {
    const punto = ZONAS_CLIMA[distritoSlug];
    if (!punto) throw new NotFoundException('Sin clima para este distrito');
    return this.clima.obtenerClimaPorDistrito(distritoSlug, punto.lat, punto.lon);
  }
}
