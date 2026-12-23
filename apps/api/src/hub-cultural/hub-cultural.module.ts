import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticuloEntity } from './articulo.entity.js';
import { ContactoEmergenciaEntity } from './contacto-emergencia.entity.js';
import { HubCulturalService } from './hub-cultural.service.js';
import { HubCulturalController } from './hub-cultural.controller.js';
import { ClimaService } from './clima.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([ArticuloEntity, ContactoEmergenciaEntity])],
  providers: [HubCulturalService, ClimaService],
  controllers: [HubCulturalController],
  exports: [HubCulturalService],
})
export class HubCulturalModule {}
