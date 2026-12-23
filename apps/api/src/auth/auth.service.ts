import { HttpException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsuariosService } from '../usuarios/usuarios.service.js';

const MAX_INTENTOS = 5;
const BLOQUEO_MS = 15 * 60 * 1000;

@Injectable()
export class AuthService {
  // Freno a la fuerza bruta, en memoria (se reinicia con el contenedor).
  private readonly fallos = new Map<string, { n: number; hasta: number }>();

  constructor(
    private readonly usuarios: UsuariosService,
    private readonly jwt: JwtService,
  ) {}

  async login(correo: string, password: string) {
    const clave = correo.toLowerCase();
    const previo = this.fallos.get(clave);
    const vigente = previo && previo.hasta > Date.now() ? previo : undefined;
    if (vigente && vigente.n >= MAX_INTENTOS) {
      throw new HttpException('Demasiados intentos. Espera 15 minutos.', HttpStatus.TOO_MANY_REQUESTS);
    }

    const usuario = await this.usuarios.validarCredenciales(correo, password);
    if (!usuario) {
      this.fallos.set(clave, { n: (vigente?.n ?? 0) + 1, hasta: Date.now() + BLOQUEO_MS });
      throw new UnauthorizedException('Credenciales inválidas');
    }
    this.fallos.delete(clave);

    const accessToken = await this.jwt.signAsync({ sub: usuario.id, rol: usuario.rol });
    return { accessToken, usuario: { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol } };
  }
}
