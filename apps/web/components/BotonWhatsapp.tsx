'use client';

import { MessageCircle } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

// Registra el clic antes de abrir WhatsApp (métrica de leads, PRD secc. 4.2).
export function BotonWhatsapp({ proveedorId, whatsapp }: { proveedorId: string; whatsapp: string }) {
  const digitos = whatsapp.replace(/\D/g, '');
  // wa.me exige código de país; los celulares peruanos tienen 9 dígitos.
  const numero = digitos.length === 9 ? `51${digitos}` : digitos;

  return (
    <a
      href={`https://wa.me/${numero}`}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => void fetch(`${API_URL}/proveedores/${proveedorId}/clic-whatsapp`, { method: 'POST' }).catch(() => {})}
      className="boton w-full !bg-[#0f7a4c] !text-white hover:!bg-[#0a5c39]"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" /> Contactar por WhatsApp
    </a>
  );
}
