// Tipos de usuario, roles y consentimientos (Ley N° 29733 - Perú) — PRD secc. 3, 4.7.

export type RolUsuario = 'local' | 'turista' | 'proveedor' | 'super_admin' | 'operador' | 'editor' | 'finanzas';

export type ModoExperiencia = 'local' | 'turista';

export interface Usuario {
  id: string;
  nombre?: string;
  correo?: string;
  telefonoWhatsapp?: string;
  distritoResidenciaSlug?: string;
  rol: RolUsuario;
  modoPreferido?: ModoExperiencia;
  creadoEn: string;
}

export type CanalConsentimiento = 'email' | 'whatsapp' | 'sms';

export interface RegistroConsentimiento {
  id: string;
  usuarioId: string;
  tipoDocumento: 'terminos_y_condiciones' | 'politica_de_privacidad' | 'marketing_comercial';
  canal?: CanalConsentimiento;
  aceptado: boolean;
  fechaHora: string;
  ip: string;
}

// Derechos ARCO (Acceso, Rectificación, Cancelación, Oposición)
export type SolicitudArco = 'acceso' | 'rectificacion' | 'cancelacion' | 'oposicion';

export interface SolicitudArcoRegistro {
  id: string;
  usuarioId: string;
  tipo: SolicitudArco;
  estado: 'pendiente' | 'atendida';
  creadoEn: string;
  atendidoEn?: string;
}
