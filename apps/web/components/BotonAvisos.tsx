'use client';

import { useEffect, useState } from 'react';
import { Bell, BellRing } from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

type Accion = (suscripcion: PushSubscriptionJSON, activar: boolean) => Promise<boolean>;

const bytes = (base64: string) => Uint8Array.from(atob(base64.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function suscripcion() {
  const registro = await navigator.serviceWorker.ready;
  const { publica } = (await (await fetch(`${API}/avisos/clave`, { cache: 'no-store' })).json()) as { publica: string };
  const clave = bytes(publica);
  let actual = await registro.pushManager.getSubscription();
  // Si las claves del servidor cambiaron, la suscripción vieja ya no sirve.
  if (actual?.options.applicationServerKey && new Uint8Array(actual.options.applicationServerKey).join() !== clave.join()) {
    await actual.unsubscribe();
    actual = null;
  }
  return actual ?? registro.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: clave });
}

// "destino" solo sirve para recordar en este teléfono que ya se activaron.
export function BotonAvisos({ destino, accion, texto }: { destino: string; accion: Accion; texto: string }) {
  const [estado, setEstado] = useState<'cargando' | 'no' | 'ios' | 'apagado' | 'activo'>('cargando');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const marca = `avisos:${destino}`;

  useEffect(() => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      setEstado(/iPhone|iPad/.test(navigator.userAgent) ? 'ios' : 'no');
      return;
    }
    setEstado(localStorage.getItem(marca) && Notification.permission === 'granted' ? 'activo' : 'apagado');
  }, [marca]);

  async function cambiar(activar: boolean) {
    setError('');
    setOcupado(true);
    try {
      if (activar && (await Notification.requestPermission()) !== 'granted') {
        setError('El navegador tiene los avisos bloqueados. Actívalos en los permisos del sitio.');
        return;
      }
      const datos = (await suscripcion()).toJSON();
      if (!(await accion(datos, activar))) throw new Error();
      if (activar) localStorage.setItem(marca, '1');
      else localStorage.removeItem(marca);
      setEstado(activar ? 'activo' : 'apagado');
    } catch {
      setError('No se pudo. Revisa tu señal e inténtalo de nuevo.');
    } finally {
      setOcupado(false);
    }
  }

  if (estado === 'cargando' || estado === 'no') return null;
  if (estado === 'ios') return <p className="rounded-2xl border border-arena-200 p-3 text-sm">Para recibir avisos en iPhone, toca Compartir, luego «Agregar a inicio» y abre la web desde ese icono.</p>;
  return (
    <div className="text-sm">
      {estado === 'activo' ? (
        <p className="flex flex-wrap items-center gap-2">
          <BellRing className="h-4 w-4 text-olivo-600" aria-hidden="true" /> Avisos activados en este teléfono.
          <button type="button" disabled={ocupado} onClick={() => cambiar(false)} className="font-semibold text-vino-700">Desactivar</button>
        </p>
      ) : (
        <button type="button" disabled={ocupado} onClick={() => cambiar(true)} className="boton-suave w-full"><Bell className="h-4 w-4" aria-hidden="true" /> {texto}</button>
      )}
      {error && <p role="alert" className="mt-1 text-red-700">{error}</p>}
    </div>
  );
}
