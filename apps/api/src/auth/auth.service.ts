import { BadRequestException, HttpException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsuariosService, huella } from '../usuarios/usuarios.service.js';

import { nuevoSecreto, verificar } from './totp.js';

const MAX_INTENTOS = 5;
const BLOQUEO_MS = 15 * 60 * 1000;

@Injectable()
export class AuthService {
  // Freno a la fuerza bruta, en memoria (se reinicia con el contenedor).
  private readonly fallos = new Map<string, { n: number; hasta: number }>();

  // Un mismo código no sirve dos veces.
  private readonly usados = new Map<string, number>();

  constructor(
    private readonly usuarios: UsuariosService,
    private readonly jwt: JwtService,
  ) {}

  async token(id: string) {
    const u = await this.usuarios.sesion(id);
    return this.jwt.signAsync({ sub: u!.id, rol: u!.rol, v: huella(u!.passwordHash) });
  }

  // Cambia la clave propia y devuelve una sesión nueva; las demás se cierran.
  async cambiarClave(id: string, actual: string, nueva: string) {
    const u = await this.usuarios.findById(id);
    if (!u?.correo || !(await this.usuarios.validarCredenciales(u.correo, actual))) throw new BadRequestException('La clave actual no es correcta');
    await this.usuarios.cambiarClave(id, nueva);
    return { accessToken: await this.token(id) };
  }

  async estado2fa(id: string) {
    return { activo: !!(await this.usuarios.findById(id))?.totpActivo };
  }

  // Genera el secreto; no queda activo hasta confirmar un código.
  async iniciar2fa(id: string) {
    const usuario = await this.usuarios.findById(id);
    if (!usuario || usuario.totpActivo) throw new BadRequestException('Ya está activada');
    const secreto = nuevoSecreto();
    await this.usuarios.guardarTotp(id, secreto, false);
    return { secreto, uri: `otpauth://totp/moquegua.info:${encodeURIComponent(usuario.correo!)}?secret=${secreto}&issuer=moquegua.info` };
  }

  async cambiar2fa(id: string, codigo: string, activar: boolean) {
    const usuario = await this.usuarios.findById(id);
    const completo = usuario?.correo ? await this.usuarios.findByCorreo(usuario.correo) : null;
    if (!completo?.totpSecreto || verificar(completo.totpSecreto, codigo) === null) {
      throw new BadRequestException('Código incorrecto');
    }
    await this.usuarios.guardarTotp(id, activar ? completo.totpSecreto : null, activar);
  }

  async login(correo: string, password: string, codigo?: string) {
    const clave = correo.toLowerCase();
    const previo = this.fallos.get(clave);
    const vigente = previo && previo.hasta > Date.now() ? previo : undefined;
    if (vigente && vigente.n >= MAX_INTENTOS) {
      throw new HttpException('Demasiados intentos. Espera 15 minutos.', HttpStatus.TOO_MANY_REQUESTS);
    }

    const usuario = await this.usuarios.validarCredenciales(correo, password);
    // Con verificación en dos pasos, la clave sola no basta.
    const paso = usuario?.totpActivo ? verificar(usuario.totpSecreto!, codigo ?? '') : null;
    if (!usuario || (usuario.totpActivo && (paso === null || this.usados.get(usuario.id) === paso))) {
      this.fallos.set(clave, { n: (vigente?.n ?? 0) + 1, hasta: Date.now() + BLOQUEO_MS });
      throw new UnauthorizedException('Credenciales inválidas');
    }
    this.fallos.delete(clave);
    if (paso !== null) this.usados.set(usuario.id, paso);

    const accessToken = await this.token(usuario.id);
    return { accessToken, usuario: { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol } };
  }
}
