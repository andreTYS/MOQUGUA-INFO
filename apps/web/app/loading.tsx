// Respuesta inmediata al tocar un enlace mientras el servidor prepara la página.
export default function Cargando() {
  return (
    <main className="contenedor animate-pulse space-y-4 py-10" aria-busy="true" aria-label="Cargando">
      <div className="h-8 w-2/3 rounded-xl bg-arena-200" />
      <div className="h-28 rounded-2xl bg-arena-100" />
      <div className="h-28 rounded-2xl bg-arena-100" />
    </main>
  );
}
