// Convierte un lugar de OpenStreetMap en la categoría y contacto del directorio.
const GASTRO = 'gastronomia-y-bebidas';
const COMERCIO = 'comercio-y-abastecimiento';
const TURISMO = 'turismo-y-hospitalidad';
const SERVICIOS = 'servicios-profesionales-y-salud';
const OFICIOS = 'oficios-y-hogar';

const REGLAS: Record<string, Record<string, [string, string]>> = {
  amenity: {
    restaurant: [GASTRO, 'restaurantes'], fast_food: [GASTRO, 'restaurantes'], cafe: [GASTRO, 'cafeterias-de-especialidad'],
    bar: [GASTRO, 'bares'], pub: [GASTRO, 'bares'], marketplace: [COMERCIO, 'mercados'], pharmacy: [COMERCIO, 'farmacias'],
    clinic: [SERVICIOS, 'clinicas'], doctors: [SERVICIOS, 'consultorios'], dentist: [SERVICIOS, 'consultorios'],
    veterinary: [SERVICIOS, 'veterinarias'], car_rental: ['transporte-y-movilidad', 'alquiler-de-vehiculos'],
  },
  shop: {
    bakery: [GASTRO, 'panaderias'], pastry: [GASTRO, 'pastelerias'], confectionery: [GASTRO, 'pastelerias'], wine: [GASTRO, 'bodegas-vitivinicolas'],
    hardware: [COMERCIO, 'ferreterias'], doityourself: [COMERCIO, 'ferreterias'], supermarket: [COMERCIO, 'minimarkets'],
    convenience: [COMERCIO, 'minimarkets'], chemist: [COMERCIO, 'farmacias'], hairdresser: [COMERCIO, 'peluquerias'],
    beauty: [COMERCIO, 'spas'], massage: [COMERCIO, 'spas'], clothes: [COMERCIO, 'tiendas-de-ropa'], books: [COMERCIO, 'librerias'],
    stationery: [COMERCIO, 'librerias'], car_repair: [SERVICIOS, 'mecanicos'], motorcycle_repair: [SERVICIOS, 'mecanicos'],
    travel_agency: [TURISMO, 'agencias-de-viajes'], locksmith: [OFICIOS, 'cerrajeria'],
  },
  tourism: {
    hotel: [TURISMO, 'hoteles'], hostel: [TURISMO, 'hospedajes'], guest_house: [TURISMO, 'hospedajes'], motel: [TURISMO, 'hospedajes'],
    museum: [TURISMO, 'atractivos-naturales-y-culturales'], attraction: [TURISMO, 'atractivos-naturales-y-culturales'],
  },
  craft: {
    carpenter: [OFICIOS, 'carpinteria'], plumber: [OFICIOS, 'gasfiteria'], electrician: [OFICIOS, 'electricidad'],
    locksmith: [OFICIOS, 'cerrajeria'], winery: [GASTRO, 'bodegas-vitivinicolas'], distillery: [GASTRO, 'pisqueras'],
  },
  office: { lawyer: [SERVICIOS, 'abogados'], accountant: [SERVICIOS, 'contadores'], travel_agent: [TURISMO, 'agencias-de-viajes'] },
};

export function clasificar(tags: Record<string, string>) {
  for (const [clave, valores] of Object.entries(REGLAS)) {
    const tipo = valores[tags[clave]];
    if (tipo) return { categoriaSlug: tipo[0], subcategoriaSlug: tipo[1] };
  }
  return null;
}

const enlace = (v?: string) => (v && /^https?:\/\/\S+$/i.test(v) && v.length <= 200 ? v : undefined);

export function contacto(tags: Record<string, string>) {
  const primero = (...claves: string[]) => claves.map((k) => tags[k]).find(Boolean)?.split(';')[0].trim();
  const redes = [enlace(primero('contact:facebook', 'facebook')), enlace(primero('contact:instagram', 'instagram'))].filter((v) => v !== undefined);
  return {
    telefono: primero('phone', 'contact:phone', 'contact:mobile', 'mobile'),
    whatsapp: primero('contact:whatsapp', 'whatsapp'),
    sitioWeb: enlace(primero('website', 'contact:website')),
    redesSociales: redes.length ? redes : undefined,
  };
}
