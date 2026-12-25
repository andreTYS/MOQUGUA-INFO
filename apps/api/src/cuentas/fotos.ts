import { BadRequestException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import sharp from 'sharp';

export const MAX_FOTOS = 3; // Plan básico (PRD secc. 4.3).
export const NOMBRE_FOTO = /^[a-f0-9-]{36}\.webp$/;
export const carpetaFotos = () => resolve(process.env.FOTOS_DIR ?? 'fotos');

// Toda imagen se vuelve a codificar: se descarta lo que no sea una foto real y
// se eliminan los metadatos (entre ellos la ubicación GPS del celular).
export async function guardarFoto(datos: Buffer) {
  const nombre = `${randomUUID()}.webp`;
  await mkdir(carpetaFotos(), { recursive: true });
  try {
    await sharp(datos, { limitInputPixels: 40_000_000 })
      .rotate()
      .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(join(carpetaFotos(), nombre));
  } catch {
    throw new BadRequestException('El archivo no es una imagen válida');
  }
  return nombre;
}

export async function borrarArchivo(nombre: string) {
  if (NOMBRE_FOTO.test(nombre)) await unlink(join(carpetaFotos(), nombre)).catch(() => {});
}
