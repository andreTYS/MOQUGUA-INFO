import { describe, expect, it } from 'vitest';
import { estaAbierto, subcategoriasDeBusqueda } from '@moqugua/shared';

describe('búsqueda con sinónimos y errores', () => {
  it('entiende sinónimos y faltas', () => {
    expect(subcategoriasDeBusqueda('plomero')).toContain('gasfiteria');
    expect(subcategoriasDeBusqueda('gasfitro')).toContain('gasfiteria');
    expect(subcategoriasDeBusqueda('Electrisista')).toContain('electricidad');
    expect(subcategoriasDeBusqueda('botica')).toContain('farmacias');
    expect(subcategoriasDeBusqueda('zzzz')).toEqual([]);
  });
});

describe('abierto ahora (hora de Perú)', () => {
  const lunes10 = new Date('2026-12-28T15:00:00Z'); // lunes 10:00 en Perú
  it('respeta día, hora y cierres pasada la medianoche', () => {
    expect(estaAbierto({ dias: [1], abre: '08:00', cierra: '18:00' }, lunes10)).toBe(true);
    expect(estaAbierto({ dias: [2], abre: '08:00', cierra: '18:00' }, lunes10)).toBe(false);
    expect(estaAbierto({ dias: [0], abre: '20:00', cierra: '11:00' }, lunes10)).toBe(true);
    expect(estaAbierto({ dias: [], veinticuatro: true }, lunes10)).toBe(true);
  });
});
