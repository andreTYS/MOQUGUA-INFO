// Taxonomía territorial de la región Moquegua, Perú.
// Fuente: PRD "Plataforma Regional Integral: moquegua.info" v1.0, sección 2.
//
// NOTA: el PRD menciona "20 distritos" en el resumen, pero la tabla de la
// sección 2 lista 21 (7 + 3 + 11). Se mantiene la tabla tal como aparece en
// el documento fuente; confirmar con la fuente oficial (INEI/RENAMU) antes
// de publicar si el conteo debe ser exactamente 20.

export interface Distrito {
  nombre: string;
  slug: string;
}

export interface Provincia {
  nombre: string;
  slug: string;
  distritos: Distrito[];
  // El PRD solo lista centros poblados de ejemplo a nivel de provincia,
  // sin indicar a qué distrito pertenece cada uno. Se guardan aquí tal
  // cual hasta tener la fuente oficial (INEI/RENAMU) con el mapeo fino.
  centrosPobladosReferencia: string[];
}

const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

function distrito(nombre: string): Distrito {
  return { nombre, slug: slugify(nombre) };
}

export const TAXONOMIA_TERRITORIAL: Provincia[] = [
  {
    nombre: 'Mariscal Nieto',
    slug: 'mariscal-nieto',
    distritos: [
      distrito('Moquegua'),
      distrito('Carumas'),
      distrito('Cuchumbaya'),
      distrito('Samegua'),
      distrito('San Cristóbal'),
      distrito('Torata'),
      distrito('San Antonio'),
    ],
    centrosPobladosReferencia: [
      'Chen Chen',
      'San Francisco',
      'Los Ángeles',
      'Tumilaca',
      'Yacango',
      'Calacoa',
      'Muylaque',
    ],
  },
  {
    nombre: 'Ilo',
    slug: 'ilo',
    distritos: [distrito('Ilo'), distrito('El Algarrobal'), distrito('Pacocha')],
    centrosPobladosReferencia: [
      'Ciudad Nueva',
      'Pampa Inalámbrica',
      'Puerto de Ilo',
      'Valle de El Algarrobal',
    ],
  },
  {
    nombre: 'General Sánchez Cerro',
    slug: 'general-sanchez-cerro',
    distritos: [
      distrito('Omate'),
      distrito('Chojata'),
      distrito('Coalaque'),
      distrito('Ichuña'),
      distrito('La Capilla'),
      distrito('Lloque'),
      distrito('Matalaque'),
      distrito('Puquina'),
      distrito('Quinistaquillas'),
      distrito('Ubinas'),
      distrito('Yunga'),
    ],
    centrosPobladosReferencia: [
      'Quinistacas',
      'Sacohaya',
      'Yalagua',
      'Tonohaya',
      'Anascapa',
    ],
  },
];
