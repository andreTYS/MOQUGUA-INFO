// Fotos reales de Moquegua; los autores se citan en /creditos.
const FOTOS = ['plaza', 'ciudad'];

export function FondoPortada() {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      {FOTOS.map((nombre, i) => (
        <picture key={nombre} className="pasa absolute inset-0" style={{ animationDelay: `${i * 8}s` }}>
          <source media="(max-width: 767px)" srcSet={`/fotos/${nombre}-movil.webp`} />
          <img src={`/fotos/${nombre}.webp`} alt="" className="h-full w-full object-cover" fetchPriority={i === 0 ? 'high' : 'low'} />
        </picture>
      ))}
      <div className="velo absolute inset-0" />
    </div>
  );
}
