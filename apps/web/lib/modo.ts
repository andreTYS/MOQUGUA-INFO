// Persistencia del modo de experiencia (Local / Turista) — PRD secc. 4.1:
// "con persistencia en cookies/perfil y cambio en un clic".
export const COOKIE_MODO = 'moqugua_modo';

export type ModoExperiencia = 'local' | 'turista';

export function esModoValido(valor: string | undefined): valor is ModoExperiencia {
  return valor === 'local' || valor === 'turista';
}
