import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Encabezado } from '@/components/Encabezado';
import { BarraMovil } from '@/components/BarraMovil';
import { RegistrarSW } from '@/components/RegistrarSW';
import { Pie } from '@/components/Pie';

export const metadata: Metadata = {
  title: 'moquegua.info — Directorio, turismo y cultura de Moquegua',
  description: 'Oficios, comercios, gastronomía, bodegas, turismo y cultura de la región Moquegua, Perú.',
};

export const viewport: Viewport = { themeColor: '#35101d', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        {/* Se aplica antes de pintar para que no parpadee el tema anterior. */}
        <script dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('tema');if(t)document.documentElement.dataset.tema=t}catch(e){}" }} />
      </head>
      <body className="flex min-h-screen flex-col pb-24 font-sans antialiased lg:pb-0">
        <Encabezado />
        <div className="flex-1">{children}</div>
        <Pie />
        <BarraMovil />
        <RegistrarSW />
      </body>
    </html>
  );
}
