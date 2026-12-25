import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConsentimientoEntity } from './consentimiento.entity.js';

@Injectable()
export class ConsentimientosService {
  constructor(
    @InjectRepository(ConsentimientoEntity) private readonly consentimientos: Repository<ConsentimientoEntity>,
  ) {}

  registrar(datos: Omit<ConsentimientoEntity, 'id' | 'creadoEn' | 'actualizadoEn'>) {
    return this.consentimientos.save(this.consentimientos.create(datos));
  }

  historialDeUsuario(usuarioId: string) {
    return this.consentimientos.find({ where: { usuarioId }, order: { creadoEn: 'DESC' } });
  }
}
