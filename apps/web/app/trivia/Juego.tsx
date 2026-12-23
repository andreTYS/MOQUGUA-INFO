'use client';

import { useState } from 'react';

const PREGUNTAS = [
  { p: '¿Cuántas provincias tiene la región Moquegua?', o: ['Dos', 'Tres', 'Cinco'], r: 1 },
  { p: '¿Cuál es la capital de la provincia General Sánchez Cerro?', o: ['Omate', 'Ilo', 'Torata'], r: 0 },
  { p: '¿Qué cultura preinca dejó su huella en Cerro Baúl?', o: ['Moche', 'Wari', 'Chavín'], r: 1 },
  { p: '¿Cuál de estas provincias tiene puerto en el océano Pacífico?', o: ['Mariscal Nieto', 'General Sánchez Cerro', 'Ilo'], r: 2 },
  { p: '¿En qué provincia se encuentra el volcán Ubinas?', o: ['Ilo', 'General Sánchez Cerro', 'Mariscal Nieto'], r: 1 },
  { p: '¿Qué museo de la ciudad de Moquegua guarda piezas arqueológicas de la región?', o: ['Museo Contisuyo', 'Museo Larco', 'Museo Tumbas Reales'], r: 0 },
];

export function Juego() {
  const [i, setI] = useState(0);
  const [elegida, setElegida] = useState<number | null>(null);
  const [puntos, setPuntos] = useState(0);

  if (i === PREGUNTAS.length) {
    return (
      <div className="tarjeta p-8 text-center">
        <p className="font-display text-4xl font-semibold text-vino-900">{puntos} / {PREGUNTAS.length}</p>
        <p className="mt-2 text-neutral-600">{puntos === PREGUNTAS.length ? '¡Conoces Moquegua!' : 'Vuelve a intentarlo.'}</p>
        <button onClick={() => { setI(0); setPuntos(0); setElegida(null); }} className="boton mt-5">Jugar otra vez</button>
      </div>
    );
  }

  const { p, o, r } = PREGUNTAS[i];
  return (
    <div className="tarjeta p-5 md:p-8">
      <p className="rotulo">Pregunta {i + 1} de {PREGUNTAS.length}</p>
      <h2 className="mt-2 text-xl font-semibold">{p}</h2>
      <div className="mt-5 space-y-2">
        {o.map((texto, n) => (
          <button
            key={texto}
            disabled={elegida !== null}
            onClick={() => { setElegida(n); if (n === r) setPuntos(puntos + 1); }}
            className={`w-full rounded-xl border p-4 text-left font-medium ${elegida === null ? 'border-arena-200 bg-white' : n === r ? 'border-olivo-600 bg-olivo-600/10' : n === elegida ? 'border-red-600 bg-red-50' : 'border-arena-200 opacity-60'}`}
          >
            {texto}
          </button>
        ))}
      </div>
      {elegida !== null && (
        <button onClick={() => { setI(i + 1); setElegida(null); }} className="boton mt-5 w-full">Siguiente</button>
      )}
    </div>
  );
}
