import { describe, expect, it } from 'vitest';
import { codigo, verificar } from './totp.js';

// Vector de prueba del RFC 6238 (secreto "12345678901234567890").
const SECRETO = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';

describe('TOTP', () => {
  it('coincide con el RFC y rechaza códigos viejos', () => {
    expect(codigo(SECRETO, 1)).toBe('287082');
    expect(verificar(SECRETO, '287082', 59_000)).toBe(1);
    expect(verificar(SECRETO, '287082', 500_000)).toBeNull();
  });
});
