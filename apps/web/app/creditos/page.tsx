export const metadata = { title: 'Créditos — moquegua.info' };

const FOTOS = [
  ['Pileta de la Plaza de Armas', 'Ibrehaut', 'CC BY-SA 4.0', 'Plaza_de_Armas_de_Moquegua_01.jpg'],
  ['Fachada de piedra frente a la plaza', 'Ibrehaut', 'CC BY-SA 4.0', 'Plaza_de_Armas_de_Moquegua_02.jpg'],
  ['La ciudad desde el mirador', 'Dtarazona', 'CC BY-SA 3.0', 'Ciudad_de_Moquegua_29072011.jpg'],
  ['Puente colgante y cúpula', 'MOQUEGUA EVENTOS', 'CC BY 3.0', 'PUENTE_COLGANTE_DE_MOQUEGUA_-_panoramio.jpg'],
  ['Barrios desde el cerro San Bernabé', 'MOQUEGUA EVENTOS', 'CC BY 3.0', 'Cerro_San_Bernabe,_Moquega_-_panoramio.jpg'],
];

export default function CreditosPage() {
  return (
    <main className="contenedor max-w-xl py-6">
      <h1 className="text-2xl font-semibold text-vino-900">Créditos</h1>
      <p className="mt-2 text-sm text-neutral-600">Fotos de Wikimedia Commons, recortadas y comprimidas. Mapas de los colaboradores de OpenStreetMap.</p>
      <ul className="tarjeta mt-4 divide-y divide-arena-200">
        {FOTOS.map(([titulo, autor, licencia, archivo]) => (
          <li key={archivo} className="p-4 text-sm">
            <a href={`https://commons.wikimedia.org/wiki/File:${archivo}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-vino-700 underline">{titulo}</a>
            <span className="block text-xs text-neutral-500">{autor} · {licencia}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
