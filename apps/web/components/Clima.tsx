import { CloudSun } from 'lucide-react';
import { pedir } from '@/lib/datos';

type Respuesta = { main?: { temp: number }; weather?: { description: string }[] } | null;

// Solo se muestra si hay datos (requiere OPENWEATHERMAP_API_KEY en el servidor).
export async function Clima({ lugares }: { lugares: [slug: string, nombre: string][] }) {
  const datos = await Promise.all(lugares.map(async ([slug, nombre]) => ({ nombre, d: await pedir<Respuesta>(`/clima/${slug}`, null) })));
  const conDatos = datos.filter((x) => x.d?.main);
  if (!conDatos.length) return null;
  return (
    <div className="flex flex-wrap gap-3" aria-label="Clima actual">
      {conDatos.map(({ nombre, d }) => (
        <div key={nombre} className="tarjeta flex items-center gap-3 px-4 py-3 text-neutral-800">
          <CloudSun className="h-6 w-6 text-sol-500" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold">{nombre} · {Math.round(d!.main!.temp)} °C</p>
            <p className="text-xs text-neutral-500 first-letter:uppercase">{d!.weather?.[0]?.description}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
