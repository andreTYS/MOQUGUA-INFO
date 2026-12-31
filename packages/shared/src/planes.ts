// Planes de negocio y reglas de puntos (PRD secc. 4.3 y 4.6). Los valores los edita el equipo en el panel.
import type { PlanProveedor } from './proveedor.ts';

export interface ReglasPlan {
  precioMes: number; // 0 = gratis (promoción), igual requiere aprobación del equipo
  fotos: number;
  destacado: boolean;
  cupones: boolean;
  reservas: boolean;
}

export interface AjustePlanes {
  yape: string;
  cuenta: string;
  titular: string;
  planes: Record<PlanProveedor, ReglasPlan>;
}

export interface PremioAzar { texto: string; puntos: number; peso: number }

export interface AjustePuntos {
  registro: number;
  porAcierto: number;
  bonoPerfecta: number;
  triviasDia: number;
  girosDia: number;
  ruleta: PremioAzar[];
  raspaDia: number;
  raspaCosto: number;
  raspa: PremioAzar[];
}

export const PLANES_INICIALES: AjustePlanes = {
  yape: '',
  cuenta: '',
  titular: '',
  planes: {
    basico: { precioMes: 0, fotos: 3, destacado: false, cupones: false, reservas: false },
    profesional: { precioMes: 0, fotos: 6, destacado: false, cupones: true, reservas: true },
    premium: { precioMes: 0, fotos: 10, destacado: true, cupones: true, reservas: true },
  },
};

export const PUNTOS_INICIALES: AjustePuntos = {
  registro: 20,
  porAcierto: 2,
  bonoPerfecta: 10,
  triviasDia: 3,
  girosDia: 1,
  ruleta: [
    { texto: '5 puntos', puntos: 5, peso: 40 },
    { texto: '10 puntos', puntos: 10, peso: 25 },
    { texto: 'Sigue intentando', puntos: 0, peso: 25 },
    { texto: '50 puntos', puntos: 50, peso: 10 },
  ],
  raspaDia: 1,
  raspaCosto: 10,
  raspa: [
    { texto: 'Nada esta vez', puntos: 0, peso: 55 },
    { texto: '15 puntos', puntos: 15, peso: 35 },
    { texto: '100 puntos', puntos: 100, peso: 10 },
  ],
};

// Plan que vale hoy: si venció, vuelve a básico.
export const planVigente = (plan: PlanProveedor, vence: string | null | undefined, hoy: string): PlanProveedor =>
  plan !== 'basico' && vence && vence >= hoy ? plan : 'basico';

// Dígito verificador del RUC (SUNAT, módulo 11). No reemplaza la consulta oficial.
export function rucValido(ruc: string): boolean {
  if (!/^(10|15|16|17|20)\d{9}$/.test(ruc)) return false;
  const suma = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2].reduce((t, factor, i) => t + factor * Number(ruc[i]), 0);
  return (11 - (suma % 11)) % 10 === Number(ruc[10]);
}

// Quien se registra solo con WhatsApp ingresa con su número; por dentro se guarda como correo.
export const correoDeWhatsapp = (numero: string) => `${numero}@whatsapp.moquegua.info`;
