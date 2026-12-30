const COLORES = ['var(--color-vino-600)', 'var(--color-sol-500)', 'var(--color-sol-300)', 'var(--color-olivo-600)'];

// Papelitos que caen al acertar; solo decorativo.
export function Confeti() {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden motion-reduce:hidden" aria-hidden="true">
      {Array.from({ length: 36 }, (_, n) => (
        <span key={n} className="papelito" style={{ left: `${(n * 37) % 100}%`, background: COLORES[n % 4], animationDelay: `${(n % 9) * 45}ms`, rotate: `${n * 29}deg` }} />
      ))}
    </div>
  );
}
