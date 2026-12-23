import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProvinciaEntity } from './provincia.entity.js';
import { DistritoEntity } from './distrito.entity.js';
import { TerritorialService } from './territorial.service.js';
import { TerritorialController } from './territorial.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([ProvinciaEntity, DistritoEntity])],
  providers: [TerritorialService],
  controllers: [TerritorialController],
  exports: [TerritorialService],
})
export class TerritorialModule {}
