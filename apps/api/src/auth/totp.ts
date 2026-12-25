import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

// Códigos de un solo uso (TOTP, RFC 6238), compatibles con Google Authenticator.
const ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function nuevoSecreto() {
  return Array.from(randomBytes(32), (b) => ALFABETO[b % 32]).join('');
}

function decodificar(secreto: string) {
  const bits = [...secreto].map((c) => ALFABETO.indexOf(c).toString(2).padStart(5, '0')).join('');
  return Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)));
}

export function codigo(secreto: string, paso: number) {
  const contador = Buffer.alloc(8);
  contador.writeBigUInt64BE(BigInt(paso));
  const h = createHmac('sha1', decodificar(secreto)).update(contador).digest();
  const i = h[h.length - 1] & 15;
  return String((h.readUInt32BE(i) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}

// Acepta el código actual y uno de margen (relojes desajustados). Devuelve el paso usado.
export function verificar(secreto: string, ingresado: string, ahora = Date.now()) {
  if (!/^\d{6}$/.test(ingresado)) return null;
  const actual = Math.floor(ahora / 30_000);
  return [actual, actual - 1, actual + 1].find((p) => timingSafeEqual(Buffer.from(codigo(secreto, p)), Buffer.from(ingresado))) ?? null;
}
