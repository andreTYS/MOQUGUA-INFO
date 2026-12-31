import { describe, expect, it } from 'vitest';
import { planVigente, rucValido } from '@moqugua/shared';
import { sortear } from '../puntos/jugadores.controller.js';
import { sumarMeses } from './planes.controller.js';

describe('planes y puntos', () => {
  it('suma meses sin saltarse de mes', () => {
    expect(sumarMeses('2027-01-31', 1)).toBe('2027-02-28');
    expect(sumarMeses('2026-12-15', 3)).toBe('2027-03-15');
  });

  it('un plan vencido vuelve a básico', () => {
    expect(planVigente('premium', '2026-12-30', '2026-12-31')).toBe('basico');
    expect(planVigente('premium', '2026-12-31', '2026-12-31')).toBe('premium');
  });

  it('valida el dígito verificador del RUC', () => {
    expect(rucValido('20131312955')).toBe(true); // SUNAT
    expect(rucValido('20131312954')).toBe(false);
  });

  it('el sorteo respeta los pesos', () => {
    const premios = [{ texto: 'a', puntos: 1, peso: 3 }, { texto: 'b', puntos: 2, peso: 1 }];
    expect([0, 1, 2, 3].map((n) => sortear(premios, n))).toEqual([0, 0, 0, 1]);
  });
});
