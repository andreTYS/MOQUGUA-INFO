import { describe, expect, it } from 'vitest';
import { clasificar, contacto } from './osm.js';

describe('importación de OpenStreetMap', () => {
  it('clasifica y descarta enlaces no seguros', () => {
    expect(clasificar({ amenity: 'pharmacy' })?.subcategoriaSlug).toBe('farmacias');
    expect(clasificar({ amenity: 'bench' })).toBeNull();
    const c = contacto({ phone: '+51 53 461111;+51 53 462222', website: 'javascript:alert(1)' });
    expect(c.telefono).toBe('+51 53 461111');
    expect(c.sitioWeb).toBeUndefined();
  });
});
