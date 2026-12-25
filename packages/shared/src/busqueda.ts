import { CATEGORIAS_PRINCIPALES } from './categorias.ts';

// Cómo llama la gente a cada servicio (PRD secc. 4.1: sinónimos locales).
const SINONIMOS: Record<string, string> = {
  gasfiteria: 'gasfitero plomero plomeria fontanero tuberia cañeria desague',
  electricidad: 'electricista luz cableado corto',
  cerrajeria: 'cerrajero llave chapa candado',
  carpinteria: 'carpintero muebles madera',
  albanileria: 'albañil maestro obra tarrajeo',
  construccion: 'constructor contratista obra',
  'tecnicos-de-electrodomesticos': 'lavadora refrigeradora cocina tecnico',
  limpieza: 'limpiar fumigacion',
  restaurantes: 'restaurante comida almuerzo menu cena',
  picanterias: 'picanteria comida tipica',
  'cafeterias-de-especialidad': 'cafe cafeteria',
  panaderias: 'pan panadero panaderia',
  pastelerias: 'torta pastel postre',
  'bodegas-vitivinicolas': 'vino bodega viñedo cata',
  pisqueras: 'pisco destileria',
  farmacias: 'botica medicina remedio pastillas',
  peluquerias: 'corte cabello pelo estilista',
  barberias: 'barbero barba',
  minimarkets: 'tienda abarrotes market',
  ferreterias: 'ferreteria herramientas cemento',
  hoteles: 'hotel habitacion dormir alojamiento',
  hospedajes: 'hostal alojamiento habitacion posada',
  'taxis-seguros': 'taxi taxista carrera',
  'couriers-y-delivery-local': 'delivery envio encomienda motorizado',
  mecanicos: 'mecanico taller auto carro moto',
  clinicas: 'medico doctor salud',
  consultorios: 'medico dentista odontologo psicologo',
  veterinarias: 'veterinario mascota perro gato',
  abogados: 'abogado legal juicio',
  contadores: 'contador impuestos sunat',
};

export const normalizar = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// Cuántas letras hay que cambiar para pasar de una palabra a otra.
function distancia(a: string, b: string) {
  let fila = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const nueva = [i];
    for (let j = 1; j <= b.length; j++) {
      nueva[j] = Math.min(nueva[j - 1] + 1, fila[j] + 1, fila[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    fila = nueva;
  }
  return fila[b.length];
}

function seParecen(buscada: string, conocida: string) {
  if (buscada === conocida || buscada === `${conocida}s`) return true;
  if (buscada.length < 4) return false;
  if (conocida.startsWith(buscada)) return true;
  return distancia(buscada, conocida) <= (buscada.length >= 7 ? 2 : 1);
}

/** Subcategorías a las que se refiere una búsqueda, aun con errores de escritura. */
export function subcategoriasDeBusqueda(consulta: string): string[] {
  const palabras = normalizar(consulta).split(/\s+/).filter((p) => p.length >= 3);
  if (!palabras.length) return [];
  return CATEGORIAS_PRINCIPALES.flatMap((c) => c.subcategorias)
    .filter((s) => {
      const conocidas = normalizar(`${s.nombre} ${SINONIMOS[s.slug] ?? ''}`).split(/\s+/).filter((p) => p.length >= 3 && p !== 'del');
      return palabras.some((p) => conocidas.some((k) => seParecen(p, k)));
    })
    .map((s) => s.slug);
}
