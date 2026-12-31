import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PLANES_INICIALES, PUNTOS_INICIALES, type AjustePlanes, type AjustePuntos } from '@moqugua/shared';
import { AjusteEntity } from './ajuste.entity.js';

@Injectable()
export class AjustesService {
  constructor(@InjectRepository(AjusteEntity) private readonly repo: Repository<AjusteEntity>) {}

  private async leer<T extends object>(clave: string, inicial: T): Promise<T> {
    const fila = await this.repo.findOneBy({ clave });
    return { ...inicial, ...(fila?.valor as Partial<T>) };
  }

  planes = () => this.leer<AjustePlanes>('planes', PLANES_INICIALES);
  puntos = () => this.leer<AjustePuntos>('puntos', PUNTOS_INICIALES);

  async guardar(clave: 'planes' | 'puntos', valor: object) {
    // JSON plano: sin las clases de validación.
    await this.repo.save({ clave, valor: JSON.parse(JSON.stringify(valor)) as object });
  }
}
