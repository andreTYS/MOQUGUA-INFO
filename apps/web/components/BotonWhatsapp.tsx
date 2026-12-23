'use client';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

interface Props {
  proveedorId: string;
  whatsapp: string;
}

// Canal de contacto trackeado (PRD secc. 4.2): registra el clic en la API
// antes de redirigir a WhatsApp, para las métricas de "leads generados".
export function BotonWhatsapp({ proveedorId, whatsapp }: Props) {
  function alHacerClic() {
    fetch(`${API_URL}/proveedores/${proveedorId}/clic-whatsapp`, { method: 'POST' }).catch(() => {
      // El tracking no debe bloquear al usuario de contactar al proveedor.
    });
  }

  const numero = whatsapp.replace(/[^0-9]/g, '');

  return (
    <a
      href={`https://wa.me/${numero}`}
      target="_blank"
      rel="noopener noreferrer"
      onClick={alHacerClic}
      className="rounded-lg bg-emerald-600 px-5 py-3 text-sm font-medium text-white hover:bg-emerald-700"
    >
      Contactar por WhatsApp
    </a>
  );
}
