import { notFound } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import type { Proveedor } from '@moqugua/shared';
import { BotonWhatsapp } from '@/components/BotonWhatsapp';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function FichaProveedorPage({ params }: Props) {
  const { id } = await params;

  let proveedor: Proveedor;
  try {
    proveedor = await apiFetch<Proveedor>(`/proveedores/${id}`);
  } catch {
    notFound();
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <div className="flex items-start justify-between">
        <h1 className="text-2xl font-bold">{proveedor!.razonSocialONombre}</h1>
        {proveedor!.selloVerificado && (
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
            Proveedor Verificado
          </span>
        )}
      </div>

      {proveedor!.descripcion && <p className="mt-3 text-neutral-700">{proveedor!.descripcion}</p>}

      {proveedor!.horariosAtencion && (
        <p className="mt-4 text-sm text-neutral-600">
          <span className="font-medium">Horarios:</span> {proveedor!.horariosAtencion}
        </p>
      )}

      {proveedor!.metodosPagoAceptados?.length > 0 && (
        <p className="mt-1 text-sm text-neutral-600">
          <span className="font-medium">Métodos de pago:</span> {proveedor!.metodosPagoAceptados.join(', ')}
        </p>
      )}

      <div className="mt-6 flex gap-3">
        {proveedor!.contacto?.whatsapp && (
          <BotonWhatsapp proveedorId={proveedor!.id} whatsapp={proveedor!.contacto.whatsapp} />
        )}
        {proveedor!.contacto?.telefono && (
          <a
            href={`tel:${proveedor!.contacto.telefono}`}
            className="rounded-lg border border-neutral-300 px-5 py-3 text-sm font-medium hover:bg-neutral-100"
          >
            Llamar
          </a>
        )}
      </div>
    </main>
  );
}
