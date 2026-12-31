'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { BadgeCheck } from 'lucide-react';
import { apiJugador, hayJugador } from '@/lib/jugador';
import { CuentaJugador } from '../../puntos/CuentaJugador';

export function Checkin({ codigo }: { codigo: string }) {
  const [sinCuenta, setSinCuenta] = useState(false);
  const [sello, setSello] = useState<{ lugar: string; puntos: number }>();
  const [aviso, setAviso] = useState('');

  const marcar = useCallback(async () => {
    if (!hayJugador()) return setSinCuenta(true);
    setSinCuenta(false);
    try {
      setSello(await apiJugador('/jugadores/checkin', { codigo }));
    } catch (e) {
      if (!hayJugador()) return setSinCuenta(true);
      setAviso((e as Error).message);
    }
  }, [codigo]);

  useEffect(() => { void marcar(); }, [marcar]);

  if (sinCuenta) return <CuentaJugador alEntrar={marcar} bienvenida={0} />;
  return (
    <div className="tarjeta space-y-3 p-6 text-center">
      {sello ? (
        <>
          <BadgeCheck className="acierto mx-auto h-16 w-16 text-olivo-600" aria-hidden="true" />
          <p className="text-xl font-semibold">{sello.lugar}</p>
          <p>Sello ganado: +{sello.puntos} puntos</p>
        </>
      ) : <p role="status">{aviso || 'Registrando tu visita…'}</p>}
      <Link href="/puntos" className="boton w-full">Ver mis puntos</Link>
    </div>
  );
}
