import type { Horario } from '@moqugua/shared';
import { DIAS_SEMANA } from '@moqugua/shared';

// Convierte los campos del formulario en un horario; null si no se llenó.
export function leerHorario(f: FormData): Horario | null {
  if (f.get('veinticuatro')) return { veinticuatro: true, dias: [0, 1, 2, 3, 4, 5, 6] };
  const dias = f.getAll('dia').map(Number);
  const abre = String(f.get('abre') ?? '');
  const cierra = String(f.get('cierra') ?? '');
  return dias.length && abre && cierra ? { dias, abre, cierra } : null;
}

export function textoHorario(h: Horario) {
  if (h.veinticuatro) return 'Las 24 horas, todos los días';
  const dias = [1, 2, 3, 4, 5, 6, 0].filter((d) => h.dias.includes(d)).map((d) => DIAS_SEMANA[d]);
  return `${dias.join(', ')} · ${h.abre} a ${h.cierra}`;
}
