import { Propuestas } from './Propuestas';

export const metadata = { title: 'Tu pedido', robots: { index: false }, referrer: 'no-referrer' as const };

export default async function PedidoPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <main className="contenedor max-w-xl py-6">
      <Propuestas token={token} />
    </main>
  );
}
