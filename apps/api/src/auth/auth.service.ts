import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsuariosService } from '../usuarios/usuarios.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuarios: UsuariosService,
    private readonly jwt: JwtService,
  ) {}

  async login(correo: string, password: string) {
    const usuario = await this.usuarios.validarCredenciales(correo, password);
    if (!usuario) throw new UnauthorizedException('Credenciales inválidas');

    const accessToken = await this.jwt.signAsync({ sub: usuario.id, rol: usuario.rol });
    return { accessToken, usuario: { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol } };
  }
}
