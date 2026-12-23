import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConsentimientoEntity } from './consentimiento.entity.js';
import { SolicitudArcoEntity } from './solicitud-arco.entity.js';

@Injectable()
export class ConsentimientosService {
  constructor(
    @InjectRepository(ConsentimientoEntity) private readonly consentimientos: Repository<ConsentimientoEntity>,
    @InjectRepository(SolicitudArcoEntity) private readonly solicitudesArco: Repository<SolicitudArcoEntity>,
  ) {}

  registrar(datos: Omit<ConsentimientoEntity, 'id' | 'creadoEn' | 'actualizadoEn'>) {
    return this.consentimientos.save(this.consentimientos.create(datos));
  }

  historialDeUsuario(usuarioId: string) {
    return this.consentimientos.find({ where: { usuarioId }, order: { creadoEn: 'DESC' } });
  }

  // "Mecanismo de autogestión para derechos ARCO ... y baja en un clic."
  solicitarArco(usuarioId: string, tipo: SolicitudArcoEntity['tipo']) {
    return this.solicitudesArco.save(this.solicitudesArco.create({ usuarioId, tipo }));
  }

  listarSolicitudesPendientes() {
    return this.solicitudesArco.find({ where: { estado: 'pendiente' }, order: { creadoEn: 'ASC' } });
  }
}
