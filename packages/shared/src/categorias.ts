// Taxonomía de categorías de proveedores — PRD sección 4.2 (extensible).

export interface Subcategoria {
  nombre: string;
  slug: string;
}

export interface CategoriaPrincipal {
  nombre: string;
  slug: string;
  subcategorias: Subcategoria[];
}

const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

function sub(nombre: string): Subcategoria {
  return { nombre, slug: slugify(nombre) };
}

export const CATEGORIAS_PRINCIPALES: CategoriaPrincipal[] = [
  {
    nombre: 'Oficios y Hogar',
    slug: 'oficios-y-hogar',
    subcategorias: [
      sub('Gasfitería'),
      sub('Construcción'),
      sub('Albañilería'),
      sub('Electricidad'),
      sub('Carpintería'),
      sub('Cerrajería'),
      sub('Técnicos de electrodomésticos'),
      sub('Limpieza'),
    ],
  },
  {
    nombre: 'Gastronomía y Bebidas',
    slug: 'gastronomia-y-bebidas',
    subcategorias: [
      sub('Restaurantes'),
      sub('Picanterías'),
      sub('Cafeterías de especialidad'),
      sub('Panaderías'),
      sub('Pastelerías'),
      sub('Bares'),
      sub('Bodegas vitivinícolas'),
      sub('Pisqueras'),
    ],
  },
  {
    nombre: 'Comercio y Abastecimiento',
    slug: 'comercio-y-abastecimiento',
    subcategorias: [
      sub('Mercados'),
      sub('Minimarkets'),
      sub('Ferreterías'),
      sub('Farmacias'),
      sub('Peluquerías'),
      sub('Barberías'),
      sub('Spas'),
      sub('Tiendas de ropa'),
      sub('Librerías'),
    ],
  },
  {
    nombre: 'Turismo y Hospitalidad',
    slug: 'turismo-y-hospitalidad',
    subcategorias: [
      sub('Hoteles'),
      sub('Hospedajes'),
      sub('Agencias de viajes'),
      sub('Operadores turísticos'),
      sub('Guías certificados'),
      sub('Recorridos y experiencias'),
      sub('Atractivos naturales y culturales'),
    ],
  },
  {
    nombre: 'Transporte y Movilidad',
    slug: 'transporte-y-movilidad',
    subcategorias: [
      sub('Transporte interprovincial'),
      sub('Taxis seguros'),
      sub('Movilidad turística privada'),
      sub('Alquiler de vehículos'),
      sub('Couriers y delivery local'),
    ],
  },
  {
    nombre: 'Servicios Profesionales y Salud',
    slug: 'servicios-profesionales-y-salud',
    subcategorias: [
      sub('Clínicas'),
      sub('Consultorios'),
      sub('Veterinarias'),
      sub('Abogados'),
      sub('Contadores'),
      sub('Mecánicos'),
    ],
  },
];
