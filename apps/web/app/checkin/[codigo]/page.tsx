import { Checkin } from './Checkin';

export const metadata = { title: 'Sello del explorador', robots: { index: false } };

export default async function CheckinPage({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  return (
    <main className="contenedor max-w-md py-8">
      <Checkin codigo={codigo} />
    </main>
  );
}
