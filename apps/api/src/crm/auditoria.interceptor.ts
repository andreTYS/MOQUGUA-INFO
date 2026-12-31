import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { tap } from 'rxjs';
import { Repository } from 'typeorm';
import { AuditoriaEntity } from './auditoria.entity.js';

const EQUIPO = ['super_admin', 'operador', 'editor', 'finanzas'];
// Solo estos campos se anotan: nunca claves ni códigos.
const VISIBLES = ['estadoModeracion', 'selloVerificado', 'estado', 'titulo', 'nombre', 'correo', 'rol'];

@Injectable()
export class AuditoriaInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AuditoriaInterceptor.name);

  constructor(@InjectRepository(AuditoriaEntity) private readonly repo: Repository<AuditoriaEntity>) {}

  intercept(contexto: ExecutionContext, siguiente: CallHandler) {
    const req = contexto.switchToHttp().getRequest();
    return siguiente.handle().pipe(
      tap(() => {
        // Se lee aquí porque "user" lo pone el guard antes de ejecutar la ruta.
        if (req.method === 'GET' || !EQUIPO.includes(req.user?.rol)) return;
        const detalle = [
          ...Object.values(req.params ?? {}),
          ...VISIBLES.filter((k) => req.body?.[k] !== undefined).map((k) => `${k}=${String(req.body[k]).slice(0, 80)}`),
        ].join(' ');
        this.repo
          .save(this.repo.create({ usuarioId: req.user.userId, rol: req.user.rol, accion: `${req.method} ${req.route?.path ?? req.path}`, detalle }))
          .catch((e) => this.logger.error(`No se pudo registrar la acción: ${e.message}`));
      }),
    );
  }
}
