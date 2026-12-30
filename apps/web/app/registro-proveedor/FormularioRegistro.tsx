'use client';

import { CamposHorario } from '@/components/CamposHorario';
import { leerHorario } from '@/lib/horario';
import Link from 'next/link';
import { useState } from 'react';
import { Check, LocateFixed } from 'lucide-react';
import { TAXONOMIA_TERRITORIAL, CATEGORIAS_PRINCIPALES } from '@moqugua/shared';
import { METODOS_PAGO } from '@/lib/datos';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

export function FormularioRegistro() {
  const [prov, setProv] = useState(TAXONOMIA_TERRITORIAL[0].slug);
  const [cat, setCat] = useState(CATEGORIAS_PRINCIPALES[0].slug);
  const [punto, setPunto] = useState<{ lat: number; lng: number }>();
  const [conCuenta, setConCuenta] = useState(false);
  const [aviso, setAviso] = useState('');
  const [estado, setEstado] = useState<'idle' | 'enviando' | 'ok' | 'error'>('idle');
  const distritos = TAXONOMIA_TERRITORIAL.find((p) => p.slug === prov)?.distritos ?? [];
  const subs = CATEGORIAS_PRINCIPALES.find((c) => c.slug === cat)?.subcategorias ?? [];

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEstado('enviando');
    const f = new FormData(e.currentTarget);
    const texto = (k: string) => String(f.get(k) ?? '').trim() || undefined;

    try {
      const res = await fetch(`${API_URL}/proveedores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razonSocialONombre: texto('razonSocialONombre'),
          categoriaSlug: cat,
          subcategoriaSlug: texto('subcategoriaSlug'),
          provinciaSlug: prov,
          distritoSlug: texto('distritoSlug'),
          direccionReferencial: texto('direccionReferencial'),
          coordenadas: punto,
          descripcion: texto('descripcion'),
          horariosAtencion: texto('horariosAtencion'),
          horario: leerHorario(f) ?? undefined,
          metodosPagoAceptados: f.getAll('pago'),
          contacto: { whatsapp: texto('whatsapp'), telefono: texto('telefono'), sitioWeb: conProtocolo(texto('sitioWeb')) },
          aceptaCondiciones: true,
          correo: texto('correo'),
          password: texto('password'),
          aceptaPrivacidad: f.get('privacidad') === 'on',
          aceptaMarketing: f.get('marketing') === 'on',
        }),
      });
      setAviso(res.status === 409 ? 'Ese correo ya tiene una cuenta. Usa otro o ingresa en «Mi negocio».' : 'No se pudo registrar. Revisa los datos e inténtalo de nuevo.');
      if (res.ok) setConCuenta(!!texto('correo'));
      setEstado(res.ok ? 'ok' : 'error');
    } catch {
      setAviso('Sin conexión. Inténtalo de nuevo.');
      setEstado('error');
    }
  }

  if (estado === 'ok') {
    return (
      <div className="tarjeta mt-8 p-8 text-center">
        <p className="font-display text-2xl font-semibold text-olivo-600">¡Registro recibido!</p>
        <p className="mt-2 text-neutral-600">Tu negocio está en revisión y aparecerá en el directorio al aprobarse.</p>
        {conCuenta ? <Link href="/mi-negocio" className="boton mt-6">Ingresar y subir fotos</Link> : <Link href="/directorio" className="boton mt-6">Ir al directorio</Link>}
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="mt-8 space-y-6">
      <fieldset className="tarjeta space-y-4 p-6">
        <legend className="rotulo px-1">Tu negocio</legend>
        <Campo texto="Nombre del negocio u oficio"><input name="razonSocialONombre" required className="campo" /></Campo>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo texto="Categoría">
            <select value={cat} onChange={(e) => setCat(e.target.value)} className="campo">
              {CATEGORIAS_PRINCIPALES.map((c) => <option key={c.slug} value={c.slug}>{c.nombre}</option>)}
            </select>
          </Campo>
          <Campo texto="Especialidad">
            <select name="subcategoriaSlug" key={cat} className="campo">
              <option value="">Elige (opcional)</option>
              {subs.map((s) => <option key={s.slug} value={s.slug}>{s.nombre}</option>)}
            </select>
          </Campo>
        </div>
        <Campo texto="Descripción"><textarea name="descripcion" rows={3} className="campo" placeholder="Qué ofreces y qué te distingue" /></Campo>
        <CamposHorario />
        <Campo texto="Nota sobre el horario (opcional)"><input name="horariosAtencion" className="campo" placeholder="Feriados previa cita" /></Campo>
        <div>
          <span className="text-sm font-medium">Medios de pago</span>
          <div className="mt-2 flex flex-wrap gap-4 text-sm">
            {Object.entries(METODOS_PAGO).map(([k, v]) => <label key={k} className="flex items-center gap-1.5"><input type="checkbox" name="pago" value={k} /> {v}</label>)}
          </div>
        </div>
      </fieldset>

      <fieldset className="tarjeta space-y-4 p-6">
        <legend className="rotulo px-1">Ubicación y contacto</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo texto="Provincia">
            <select value={prov} onChange={(e) => setProv(e.target.value)} className="campo">
              {TAXONOMIA_TERRITORIAL.map((p) => <option key={p.slug} value={p.slug}>{p.nombre}</option>)}
            </select>
          </Campo>
          <Campo texto="Distrito">
            <select name="distritoSlug" key={prov} className="campo">
              {distritos.map((d) => <option key={d.slug} value={d.slug}>{d.nombre}</option>)}
            </select>
          </Campo>
        </div>
        <Campo texto="Dirección o referencia"><input name="direccionReferencial" className="campo" /></Campo>
        <button
          type="button"
          className="boton-suave"
          onClick={() => navigator.geolocation.getCurrentPosition(({ coords }) => setPunto({ lat: coords.latitude, lng: coords.longitude }))}
        >
          {punto ? <><Check className="h-4 w-4" aria-hidden="true" /> Ubicación guardada</> : <><LocateFixed className="h-4 w-4" aria-hidden="true" /> Estoy en mi negocio: usar mi ubicación</>}
        </button>
        <Campo texto="Página web o Facebook (opcional)"><input name="sitioWeb" inputMode="url" maxLength={190} className="campo" placeholder="facebook.com/tunegocio" /></Campo>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo texto="WhatsApp"><input name="whatsapp" type="tel" required className="campo" placeholder="9XXXXXXXX" /></Campo>
          <Campo texto="Teléfono (opcional)"><input name="telefono" type="tel" className="campo" /></Campo>
        </div>
      </fieldset>

      <fieldset className="tarjeta space-y-4 p-6">
        <legend className="rotulo px-1">Tu cuenta (opcional)</legend>
        <p className="text-sm text-neutral-600">Créala para editar tu ficha y subir hasta 3 fotos.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo texto="Correo"><input name="correo" type="email" autoComplete="email" className="campo" /></Campo>
          <Campo texto="Clave (8 o más)"><input name="password" type="password" minLength={8} autoComplete="new-password" className="campo" /></Campo>
        </div>
      </fieldset>

      <div className="space-y-2 text-sm">
        <label className="flex gap-2"><input type="checkbox" name="privacidad" required /> <span>Acepto la <Link href="/privacidad" target="_blank" className="font-semibold text-vino-700 underline">política de privacidad</Link> y la publicación de mis datos de contacto.</span></label>
        <label className="flex gap-2"><input type="checkbox" name="marketing" /> <span>Quiero recibir novedades y ofertas por WhatsApp (opcional).</span></label>
      </div>

      <button type="submit" disabled={estado === 'enviando'} className="boton w-full">{estado === 'enviando' ? 'Enviando...' : 'Registrar negocio gratis'}</button>
      {estado === 'error' && <p role="alert" className="text-sm text-red-700">{aviso}</p>}
    </form>
  );
}

// La gente escribe "mitienda.com" sin "https://".
const conProtocolo = (url?: string) => (url && !/^https?:\/\//i.test(url) ? `https://${url}` : url);

function Campo({ texto, children }: { texto: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm font-medium">
      {texto}
      <span className="mt-1.5 block font-normal">{children}</span>
    </label>
  );
}
