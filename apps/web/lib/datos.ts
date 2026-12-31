import type { Horario, Servicio } from '@moqugua/shared';
import { CATEGORIAS_PRINCIPALES, TAXONOMIA_TERRITORIAL } from '@moqugua/shared';
import { apiFetch } from './api';

export interface Ficha {
  id: string;
  razonSocialONombre: string;
  categoriaSlug: string;
  subcategoriaSlug?: string | null;
  provinciaSlug: string;
  distritoSlug: string;
  direccionReferencial?: string | null;
  descripcion?: string | null;
  horariosAtencion?: string | null;
  metodosPagoAceptados?: string[];
  contacto?: { whatsapp?: string; telefono?: string; sitioWeb?: string; redesSociales?: string[] };
  selloVerificado?: boolean;
  galeriaUrls?: string[];
  horario?: Horario | null;
  servicios?: Servicio[];
  reservas?: boolean;
}

export interface Articulo {
  slug: string;
  titulo: string;
  tipo: string;
  contenido: string;
  provinciaSlug?: string | null;
  distritoSlug?: string | null;
}

export interface Pagina {
  items: Ficha[];
  total: number;
  pagina: number;
  porPagina: number;
}

// Si la API no responde, la página se muestra igual con la sección vacía.
export async function pedir<T>(ruta: string, porDefecto: T): Promise<T> {
  try {
    return await apiFetch<T>(ruta);
  } catch {
    return porDefecto;
  }
}

export const PAGINA_VACIA: Pagina = { items: [], total: 0, pagina: 1, porPagina: 20 };

export const TIPOS_ARTICULO: Record<string, string> = {
  historia: 'Historia y patrimonio',
  geografia: 'Geografía y naturaleza',
  noticia: 'Noticias',
  evento: 'Agenda',
  dato_curioso: 'Cultura viva',
};

export const METODOS_PAGO: Record<string, string> = {
  efectivo: 'Efectivo',
  yape: 'Yape',
  plin: 'Plin',
  tarjeta: 'Tarjeta',
  transferencia: 'Transferencia',
};

export const provincia = (slug?: string | null) => TAXONOMIA_TERRITORIAL.find((p) => p.slug === slug);
export const distrito = (slug?: string | null) =>
  TAXONOMIA_TERRITORIAL.flatMap((p) => p.distritos).find((d) => d.slug === slug);
export const categoria = (slug?: string | null) => CATEGORIAS_PRINCIPALES.find((c) => c.slug === slug);
export const subcategoria = (slug?: string | null) =>
  CATEGORIAS_PRINCIPALES.flatMap((c) => c.subcategorias.map((s) => ({ ...s, categoriaSlug: c.slug }))).find(
    (s) => s.slug === slug,
  );

export const urlFoto = (nombre: string) => `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api'}/fotos/${nombre}`;

// Recorre las páginas del directorio (la API entrega hasta 200 por vez).
export async function todosLosNegocios(maximo = 2000) {
  const items: Ficha[] = [];
  for (let pagina = 1; items.length < maximo; pagina++) {
    const r = await pedir<Pagina>(`/proveedores?porPagina=200&pagina=${pagina}`, PAGINA_VACIA);
    items.push(...r.items);
    if (!r.items.length || items.length >= r.total) break;
  }
  return items;
}
