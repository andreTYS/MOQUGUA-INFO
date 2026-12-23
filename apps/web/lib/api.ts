// En el servidor (SSR) se llama a la API por la red interna de Docker;
// NEXT_PUBLIC_API_URL es la URL pública y se fija al compilar.
const API_URL =
  process.env.API_URL_INTERNAL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    // El directorio y el hub cultural cambian poco; revalidar cada 5 min
    // evita golpear la API en cada visita (SEO/rendimiento — PRD secc. 7).
    next: { revalidate: 300 },
  });
  if (!res.ok) {
    throw new Error(`Error ${res.status} llamando a ${path}`);
  }
  return res.json();
}
