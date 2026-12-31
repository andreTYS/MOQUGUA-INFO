import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Like, Repository } from 'typeorm';
import { UsuarioEntity } from '../usuarios/usuario.entity.js';
import { MovimientoEntity } from './puntos.entity.js';

@Injectable()
export class PuntosService {
  constructor(@InjectRepository(MovimientoEntity) private readonly movimientos: Repository<MovimientoEntity>) {}

  // Todo gasto o premio bloquea la cuenta: dos toques a la vez no pueden pasarse de los límites.
  conCuenta<T>(usuarioId: string, tarea: (m: EntityManager) => Promise<T>) {
    return this.movimientos.manager.transaction(async (m) => {
      await m.findOneOrFail(UsuarioEntity, { where: { id: usuarioId }, lock: { mode: 'pessimistic_write' } });
      return tarea(m);
    });
  }

  async saldo(usuarioId: string, m: EntityManager = this.movimientos.manager) {
    const r = await m
      .createQueryBuilder(MovimientoEntity, 'p')
      .select('COALESCE(SUM(p.puntos), 0)::int', 'saldo')
      .where('p.usuarioId = :usuarioId', { usuarioId })
      .getRawOne<{ saldo: number }>();
    return r?.saldo ?? 0;
  }

  // Veces que ya hizo algo en la fecha (la referencia empieza con ella).
  usos(usuarioId: string, motivo: MovimientoEntity['motivo'], fecha: string, m: EntityManager = this.movimientos.manager) {
    return m.countBy(MovimientoEntity, { usuarioId, motivo, referencia: Like(`${fecha}:%`) });
  }

  anotar(m: EntityManager, datos: Pick<MovimientoEntity, 'usuarioId' | 'puntos' | 'motivo' | 'referencia' | 'detalle'>) {
    return m.save(m.create(MovimientoEntity, datos));
  }
}
