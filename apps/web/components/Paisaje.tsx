// Ilustración propia del paisaje moqueguano: sol, cordillera, volcán y viñedos.
export function Paisaje() {
  return (
    <svg viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice" className="block h-32 w-full md:h-52" aria-hidden="true">
      <circle cx="930" cy="70" r="42" fill="#f7c566" />
      <path d="M0 150 L150 80 L260 130 L420 50 L450 62 L470 50 L640 150 L800 100 L950 150 L1080 90 L1200 140 V220 H0Z" fill="#8a2846" opacity="0.75" />
      <path d="M0 170 C200 120 380 200 600 165 C820 130 1000 190 1200 155 V220 H0Z" fill="#4d6b36" />
      <path d="M0 195 C250 165 450 215 700 190 C900 170 1050 205 1200 188 V220 H0Z" fill="#fdfaf4" />
    </svg>
  );
}
