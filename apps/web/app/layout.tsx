import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'moquegua.info — Plataforma Regional de Moquegua',
  description:
    'Directorio, turismo y cultura de la región Moquegua, Perú: oficios, comercios, gastronomía, bodegas, rutas y más.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-neutral-50 text-neutral-900 antialiased">{children}</body>
    </html>
  );
}
