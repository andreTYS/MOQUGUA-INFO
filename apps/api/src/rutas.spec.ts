import { describe, expect, it } from 'vitest';
import { comoLlegar, type LineaTransporte } from '@moqugua/shared';

const linea = (id: string, recorrido: [number, number][], idaYVuelta = true): LineaTransporte => ({ id, nombre: id, color: '#000000', provinciaSlug: 'ilo', idaYVuelta, recorrido });

describe('comoLlegar', () => {
  const horizontal = linea('A', [[-17.2, -70.95], [-17.2, -70.9]]);
  const vertical = linea('B', [[-17.2, -70.9], [-17.15, -70.9]]);

  it('toma una sola línea y permite subir a mitad de un tramo largo', () => {
    const [v] = comoLlegar([horizontal], [-17.201, -70.94], [-17.201, -70.91]);
    expect(v.tramos.map((t) => t.linea.id)).toEqual(['A']);
    expect(v.caminata).toBeLessThan(300);
  });

  it('respeta el sentido de una línea de solo ida', () => {
    const soloIda = linea('A', horizontal.recorrido, false);
    expect(comoLlegar([soloIda], [-17.2, -70.91], [-17.2, -70.94])).toEqual([]);
  });

  it('propone un transbordo', () => {
    const [v] = comoLlegar([horizontal, vertical], [-17.2, -70.94], [-17.16, -70.9]);
    expect(v.tramos.map((t) => t.linea.id)).toEqual(['A', 'B']);
  });

  it('no inventa rutas lejos de cualquier línea', () => {
    expect(comoLlegar([horizontal], [-17.6, -71.3], [-17.2, -70.91])).toEqual([]);
  });
});
