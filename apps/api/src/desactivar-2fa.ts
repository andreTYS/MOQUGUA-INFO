import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { UsuariosService } from './usuarios/usuarios.service.js';

// Si se pierde el celular: docker compose exec moqugua-api node dist/desactivar-2fa.js correo@ejemplo.com
const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
const usuarios = app.get(UsuariosService);
const usuario = await usuarios.findByCorreo(process.argv[2] ?? '');
if (usuario) await usuarios.guardarTotp(usuario.id, null, false);
console.log(usuario ? 'Verificación en dos pasos desactivada.' : 'No existe ese correo.');
await app.close();
