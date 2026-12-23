import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Encabezado } from '@/components/Encabezado';
import { Pie } from '@/components/Pie';

export const metadata: Metadata = {
  title: 'moquegua.info — Directorio, turismo y cultura de Moquegua',
  description: 'Oficios, comercios, gastronomía, bodegas, turismo y cultura de la región Moquegua, Perú.',
};

export const viewport: Viewport = { themeColor: '#35101d' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <Encabezado />
        <div className="flex-1">{children}</div>
        <Pie />
      </body>
    </html>
  );
}
