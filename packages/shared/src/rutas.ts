// "¿Cómo llego?": qué línea de combi tomar entre dos puntos [latitud, longitud].
export type Coordenada = [number, number];
export interface LineaTransporte {
  id: string;
  nombre: string;
  color: string;
  provinciaSlug: string;
  pasaje?: string | null;
  horario?: string | null;
  idaYVuelta: boolean;
  recorrido: Coordenada[];
}

export interface Tramo {
  linea: LineaTransporte;
  sube: Coordenada;
  baja: Coordenada;
  metros: number;
}
export interface Viaje {
  tramos: Tramo[];
  caminata: number; // metros a pie en total
  total: number; // metros en vehículo + a pie
}

const CAMINA_MAX = 700; // hasta la combi o desde ella
const TRANSBORDO_MAX = 300;

export function distanciaMetros(a: Coordenada, b: Coordenada) {
  const rad = Math.PI / 180;
  const x = (b[1] - a[1]) * rad * Math.cos(((a[0] + b[0]) / 2) * rad);
  const y = (b[0] - a[0]) * rad;
  return Math.hypot(x, y) * 6_371_000;
}

// El trazo se dibuja con pocos puntos: se rellena cada ~40 m para poder subir en cualquier parte.
function densificar(recorrido: Coordenada[]) {
  const puntos: Coordenada[] = [];
  const recorridos: number[] = [];
  let acumulado = 0;
  recorrido.forEach((b, i) => {
    if (i === 0) {
      puntos.push(b);
      recorridos.push(0);
      return;
    }
    const a = recorrido[i - 1];
    const largo = distanciaMetros(a, b);
    const pasos = Math.max(1, Math.ceil(largo / 40));
    for (let n = 1; n <= pasos; n++) {
      puntos.push([a[0] + ((b[0] - a[0]) * n) / pasos, a[1] + ((b[1] - a[1]) * n) / pasos]);
      recorridos.push(acumulado + (largo * n) / pasos);
    }
    acumulado += largo;
  });
  return { puntos, recorridos };
}

type Densa = ReturnType<typeof densificar> & { linea: LineaTransporte };

function cercano(d: Densa, p: Coordenada) {
  let indice = 0;
  let metros = Infinity;
  d.puntos.forEach((q, i) => {
    const m = distanciaMetros(p, q);
    if (m < metros) [indice, metros] = [i, m];
  });
  return { indice, metros };
}

function tramo(d: Densa, i: number, j: number): Tramo | null {
  if (i === j || (!d.linea.idaYVuelta && j < i)) return null;
  return { linea: d.linea, sube: d.puntos[i], baja: d.puntos[j], metros: Math.abs(d.recorridos[j] - d.recorridos[i]) };
}

export function comoLlegar(lineas: LineaTransporte[], origen: Coordenada, destino: Coordenada): Viaje[] {
  const densas: Densa[] = lineas.map((linea) => ({ linea, ...densificar(linea.recorrido) }));
  const suben = densas.map((d) => ({ d, ...cercano(d, origen) })).filter((x) => x.metros <= CAMINA_MAX);
  const bajan = densas.map((d) => ({ d, ...cercano(d, destino) })).filter((x) => x.metros <= CAMINA_MAX);
  const viajes: Viaje[] = [];
  const agregar = (tramos: Tramo[], caminata: number) =>
    viajes.push({ tramos, caminata, total: caminata + tramos.reduce((s, t) => s + t.metros, 0) });

  for (const a of suben) {
    for (const b of bajan) {
      if (a.d === b.d) {
        const t = tramo(a.d, a.indice, b.indice);
        if (t) agregar([t], a.metros + b.metros);
        continue;
      }
      // Un transbordo: los dos puntos más próximos entre ambas líneas que respeten el sentido.
      let mejor: { tramos: Tramo[]; caminata: number; costo: number } | null = null;
      for (let i = 0; i < a.d.puntos.length; i += 2) {
        const t1 = tramo(a.d, a.indice, i);
        if (!t1) continue;
        const c = cercano(b.d, a.d.puntos[i]);
        if (c.metros > TRANSBORDO_MAX) continue;
        const t2 = tramo(b.d, c.indice, b.indice);
        if (!t2) continue;
        const caminata = a.metros + c.metros + b.metros;
        const costo = t1.metros + t2.metros + caminata * 4;
        if (!mejor || costo < mejor.costo) mejor = { tramos: [t1, t2], caminata, costo };
      }
      if (mejor) agregar(mejor.tramos, mejor.caminata);
    }
  }
  // Caminar pesa más que ir sentado, y cambiar de combi cuesta otro pasaje.
  const costo = (v: Viaje) => v.total + v.caminata * 3 + (v.tramos.length - 1) * 1500;
  return viajes.sort((x, y) => costo(x) - costo(y)).slice(0, 3);
}
