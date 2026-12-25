// Horario estructurado, para saber si un negocio está abierto (PRD secc. 4.1).
export interface Horario {
  veinticuatro?: boolean;
  dias: number[]; // 0 = domingo … 6 = sábado
  abre?: string; // "08:00"
  cierra?: string; // "18:00"; menor que "abre" si cierra pasada la medianoche
}

export interface Servicio {
  nombre: string;
  precio?: string;
}

export const DIAS_SEMANA = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

// Hora de Perú (UTC-5, sin horario de verano).
export function ahoraEnPeru(fecha = new Date()) {
  const local = new Date(fecha.getTime() - 5 * 3600_000);
  const dia = local.getUTCDay();
  return { dia, ayer: (dia + 6) % 7, hora: local.toISOString().slice(11, 16) };
}

export function estaAbierto(h: Horario, fecha = new Date()) {
  if (h.veinticuatro) return true;
  if (!h.abre || !h.cierra) return false;
  const { dia, ayer, hora } = ahoraEnPeru(fecha);
  if (h.abre < h.cierra) return h.dias.includes(dia) && hora >= h.abre && hora < h.cierra;
  return (h.dias.includes(dia) && hora >= h.abre) || (h.dias.includes(ayer) && hora < h.cierra);
}
