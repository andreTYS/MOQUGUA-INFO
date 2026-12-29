const COMMONS = 'https://commons.wikimedia.org/wiki/File:';
// Fotos reales de Moquegua; la licencia exige mostrar al autor (ver public/fotos/CREDITOS.md).
const FOTOS = [
  { nombre: 'plaza', autor: 'Ibrehaut', licencia: 'CC BY-SA 4.0', archivo: 'Plaza_de_Armas_de_Moquegua_01.jpg' },
  { nombre: 'ciudad', autor: 'Dtarazona', licencia: 'CC BY-SA 3.0', archivo: 'Ciudad_de_Moquegua_29072011.jpg' },
];

export function FondoPortada() {
  return (
    <>
      <div className="absolute inset-0" aria-hidden="true">
        {FOTOS.map((f, i) => (
          <picture key={f.nombre} className="pasa absolute inset-0" style={{ animationDelay: `${i * 8}s` }}>
            <source media="(max-width: 767px)" srcSet={`/fotos/${f.nombre}-movil.webp`} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/fotos/${f.nombre}.webp`} alt="" className="h-full w-full object-cover" fetchPriority={i === 0 ? 'high' : 'low'} />
          </picture>
        ))}
        <div className="velo absolute inset-0" />
      </div>
      <p className="absolute top-1.5 right-3 z-10 text-[10px] text-white/80">
        Fotos:{' '}
        {FOTOS.map((f, i) => (
          <span key={f.nombre}>
            {i > 0 && ' · '}
            <a href={`${COMMONS}${f.archivo}`} target="_blank" rel="noopener noreferrer" className="underline">{f.autor}, {f.licencia}</a>
          </span>
        ))}
      </p>
    </>
  );
}
