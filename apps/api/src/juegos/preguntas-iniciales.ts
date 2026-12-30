// Se cargan solo si no hay ninguna pregunta. Fotos en apps/web/public (ver CREDITOS.md).
export const PREGUNTAS_INICIALES: { enunciado: string; opciones: string[]; correcta: number; imagen?: string; credito?: string; fotos?: string[] }[] = [
  { enunciado: 'Toca el puente colgante de Moquegua', opciones: ['Foto 1', 'Foto 2', 'Foto 3'], correcta: 1, fotos: ['/juegos/pileta.webp', '/juegos/puente.webp', '/juegos/barrios.webp'], credito: 'Wikimedia Commons: Ibrehaut y MOQUEGUA EVENTOS' },
  { enunciado: '¿Cuál es la pileta de la Plaza de Armas?', opciones: ['Foto 1', 'Foto 2', 'Foto 3'], correcta: 2, fotos: ['/juegos/fachada.webp', '/juegos/mirador.webp', '/juegos/pileta.webp'], credito: 'Wikimedia Commons: Ibrehaut y Dtarazona' },
  { enunciado: '¿En qué plaza está esta pileta de fierro?', opciones: ['Plaza de Armas de Moquegua', 'Plaza de Omate', 'Plaza de Ilo'], correcta: 0, imagen: '/fotos/plaza.webp', credito: 'Ibrehaut, CC BY-SA 4.0' },
  { enunciado: '¿Qué ciudad se ve desde este mirador?', opciones: ['Ilo', 'Moquegua', 'Torata'], correcta: 1, imagen: '/fotos/ciudad.webp', credito: 'Dtarazona, CC BY-SA 3.0' },
  { enunciado: '¿Cuántas provincias tiene la región Moquegua?', opciones: ['Dos', 'Tres', 'Cinco'], correcta: 1 },
  { enunciado: '¿Cuál es la capital de la provincia General Sánchez Cerro?', opciones: ['Omate', 'Ilo', 'Torata'], correcta: 0 },
  { enunciado: '¿Qué cultura preinca dejó su huella en Cerro Baúl?', opciones: ['Moche', 'Wari', 'Chavín'], correcta: 1 },
  { enunciado: '¿Cuál de estas provincias tiene puerto en el océano Pacífico?', opciones: ['Mariscal Nieto', 'General Sánchez Cerro', 'Ilo'], correcta: 2 },
  { enunciado: '¿En qué provincia se encuentra el volcán Ubinas?', opciones: ['Ilo', 'General Sánchez Cerro', 'Mariscal Nieto'], correcta: 1 },
  { enunciado: '¿Qué museo de la ciudad de Moquegua guarda piezas arqueológicas de la región?', opciones: ['Museo Contisuyo', 'Museo Larco', 'Museo Tumbas Reales'], correcta: 0 },
];
