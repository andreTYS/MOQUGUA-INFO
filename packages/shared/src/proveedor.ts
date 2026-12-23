// Tipos del dominio "Proveedor" — PRD secciones 4.2, 4.3, 5.

export type PlanProveedor = 'basico' | 'profesional' | 'premium';

export type EstadoModeracion = 'pendiente' | 'aprobado' | 'rechazado' | 'suspendido';

export type MetodoPago =
  | 'efectivo'
  | 'yape'
  | 'plin'
  | 'tarjeta'
  | 'pago_efectivo'
  | 'transferencia';

export interface UbicacionGeografica {
  provinciaSlug: string;
  distritoSlug: string;
  // El PRD contempla precisión geoespacial ("a menos de 3 km") vía PostGIS.
  latitud?: number;
  longitud?: number;
  direccionReferencial?: string;
}

export interface CanalContacto {
  whatsapp?: string;
  telefono?: string;
  sitioWeb?: string;
  redesSociales?: string[];
}

export interface Proveedor {
  id: string;
  razonSocialONombre: string;
  rucODni?: string;
  categoriaSlug: string;
  subcategoriaSlug?: string;
  ubicacion: UbicacionGeografica;
  descripcion?: string;
  galeriaUrls: string[];
  horariosAtencion?: string;
  metodosPagoAceptados: MetodoPago[];
  contacto: CanalContacto;
  plan: PlanProveedor;
  estadoModeracion: EstadoModeracion;
  selloVerificado: boolean;
  calificacionPromedio?: number;
  creadoEn: string;
  actualizadoEn: string;
}

export interface Resena {
  id: string;
  proveedorId: string;
  usuarioId: string;
  calificacion: 1 | 2 | 3 | 4 | 5;
  comentario?: string;
  fotos?: string[];
  moderada: boolean;
  creadoEn: string;
}
