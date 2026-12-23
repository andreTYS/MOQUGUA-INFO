import type { Metadata } from 'next';
import './globals.css';
import { Encabezado } from '@/components/Encabezado';
import { Pie } from '@/components/Pie';

export const metadata: Metadata = {
  title: 'moquegua.info — Plataforma Regional de Moquegua',
  description:
    'Directorio, turismo y cultura de la región Moquegua, Perú: oficios, comercios, gastronomía, bodegas, rutas y más.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="flex min-h-screen flex-col antialiased">
        <Encabezado />
        <div className="flex-1">{children}</div>
        <Pie />
      </body>
    </html>
  );
}
