import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsuariosService, huella } from '../usuarios/usuarios.service.js';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

export interface JwtPayload {
  sub: string;
  rol: string;
  v?: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly usuarios: UsuariosService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET ?? 'cambia-este-secreto-en-produccion',
    });
  }

  // Una cuenta borrada, con otro rol o con otra clave pierde la sesión al instante.
  async validate(payload: JwtPayload) {
    const u = await this.usuarios.sesion(payload.sub);
    if (!u || u.rol !== payload.rol || (u.rol !== 'local' && payload.v !== huella(u.passwordHash))) throw new UnauthorizedException();
    return { userId: u.id, rol: u.rol };
  }
}
