import { estaAbierto, type Horario } from '@moqugua/shared';

export function EstadoHorario({ horario }: { horario?: Horario | null }) {
  if (!horario) return null;
  const abierto = estaAbierto(horario);
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${abierto ? 'bg-green-100 text-green-800' : 'bg-neutral-100 text-neutral-500'}`}>
      {abierto ? 'Abierto ahora' : 'Cerrado ahora'}
    </span>
  );
}
