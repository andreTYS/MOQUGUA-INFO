import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { UsuariosService } from './usuarios/usuarios.service.js';

// Crea el primer usuario super_admin (necesario para moderar proveedores).
// Uso: ADMIN_CORREO=... ADMIN_PASSWORD=... node dist/crear-admin.js
const correo = process.env.ADMIN_CORREO;
const password = process.env.ADMIN_PASSWORD;
if (!correo || !password || password.length < 10) {
  console.error('Define ADMIN_CORREO y ADMIN_PASSWORD (mínimo 10 caracteres).');
  process.exit(1);
}

const app = await NestFactory.createApplicationContext(AppModule);
const usuarios = app.get(UsuariosService);

if (await usuarios.findByCorreo(correo)) {
  console.log(`Ya existe un usuario con el correo ${correo}; no se modificó.`);
} else {
  await usuarios.crear({ nombre: 'Administrador', correo, password, rol: 'super_admin' });
  console.log(`Administrador ${correo} creado.`);
}
await app.close();
