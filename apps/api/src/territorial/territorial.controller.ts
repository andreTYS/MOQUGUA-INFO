import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TerritorialService } from './territorial.service.js';

// Landing territorial dinámica (PRD secc. 2): moquegua.info/:provincia/:distrito
@ApiTags('territorial')
@Controller('territorial')
export class TerritorialController {
  constructor(private readonly territorial: TerritorialService) {}

  @Get()
  findAll() {
    return this.territorial.findAll();
  }

  @Get(':provinciaSlug')
  async findProvincia(@Param('provinciaSlug') provinciaSlug: string) {
    const provincia = await this.territorial.findProvincia(provinciaSlug);
    if (!provincia) throw new NotFoundException('Provincia no encontrada');
    return provincia;
  }

  @Get(':provinciaSlug/:distritoSlug')
  async findDistrito(
    @Param('provinciaSlug') provinciaSlug: string,
    @Param('distritoSlug') distritoSlug: string,
  ) {
    const distrito = await this.territorial.findDistrito(provinciaSlug, distritoSlug);
    if (!distrito) throw new NotFoundException('Distrito no encontrado');
    return distrito;
  }
}
