// Ilustración propia del paisaje moqueguano. Si existe public/fotos/portada.jpg, se usa la foto.
export function Paisaje() {
  return (
    <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <circle cx="1010" cy="120" r="54" fill="#f4c878" opacity="0.85" />
      <path d="M0 330L170 220 300 290 520 150 560 172 590 150 800 310 960 240 1100 320 1200 270V420H0Z" fill="#8a2846" opacity="0.55" />
      <path d="M0 360C200 300 380 390 600 340S1000 370 1200 320V420H0Z" fill="#47632f" opacity="0.6" />
      <path d="M0 395C250 350 450 420 700 385S1050 400 1200 375V420H0Z" fill="#1f0a11" opacity="0.55" />
    </svg>
  );
}
