import { apiAdmin } from '@/lib/admin';

// Los valores que empiezan con = + - @ se neutralizan para que Excel no los ejecute como fórmula.
const celda = (v: unknown) => {
  const s = String(v ?? '');
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

export async function GET(_req: Request, { params }: { params: Promise<{ tipo: string }> }) {
  const { tipo } = await params;
  if (!['negocios', 'clientes', 'campanas', 'cobros'].includes(tipo)) return new Response(null, { status: 404 });
  const filas =
    tipo === 'campanas' ? await apiAdmin<Record<string, unknown>[]>('/admin/campanas')
    : tipo === 'cobros' ? (await apiAdmin<{ cobros: Record<string, unknown>[] }>('/admin/cobros')).cobros
    : await apiAdmin<Record<string, unknown>[]>(`/admin/crm/${tipo}`);
  const columnas = Object.keys(filas[0] ?? { sin_datos: '' });
  const csv = [columnas, ...filas.map((f) => columnas.map((c) => f[c]))].map((f) => f.map(celda).join(';')).join('\r\n');
  // La marca BOM hace que Excel respete las tildes.
  return new Response(`\ufeff${csv}`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${tipo}-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
