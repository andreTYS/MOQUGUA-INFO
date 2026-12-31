import Link from 'next/link';
import { aceptarCondiciones } from './acciones';

export const metadata = { title: 'Condiciones del servicio — moquegua.info' };

const SECCIONES = [
  ['Qué es moquegua.info', 'Un directorio de negocios, oficios y turismo de la región Moquegua, operado por Moquegua Info. La aplicación fue desarrollada por Moqueguasoft. Conecta a las personas con los negocios; no vende ni presta los servicios publicados.'],
  ['Puntos, cupones y juegos', 'Los puntos no son dinero: no se venden, no se transfieren ni se cambian por efectivo. Cada cupón lo ofrece y lo cumple el negocio indicado, se usa una sola vez y puede tener fecha de vencimiento. Podemos anular puntos obtenidos con trampas o cuentas duplicadas.'],
  ['Planes y reservas', 'Los planes de pago se activan cuando confirmamos el depósito. La reserva es un pedido al negocio: queda firme cuando el negocio la confirma, y el pago se acuerda directamente con él.'],
  ['Quién puede registrarse', 'Personas mayores de edad que ofrezcan un negocio u oficio real y tengan derecho a publicar sus datos.'],
  ['Tu información', 'Debe ser verdadera y estar al día. No publiques datos ni fotos de terceros sin permiso, contenido ofensivo, ni productos o servicios prohibidos por ley.'],
  ['Revisión', 'Cada ficha se revisa antes de publicarse. Podemos corregirla, rechazarla o retirarla si incumple estas condiciones o recibimos reportes comprobados.'],
  ['Costo', 'El registro es gratuito durante el lanzamiento. Si en el futuro hay planes pagados, se avisará antes y no se cobrará nada sin tu aceptación.'],
  ['Reseñas', 'Los visitantes pueden opinar sobre tu negocio. Puedes responder. Retiramos las reseñas falsas u ofensivas.'],
  ['Premios y promociones', 'Si ofreces un premio en los juegos, te comprometes a entregarlo en las condiciones publicadas.'],
  ['Responsabilidad', 'El trato, el precio, el pago y la calidad del servicio son acordados entre tú y tu cliente. La plataforma no responde por ese acuerdo.'],
  ['Retirar tu ficha', 'Puedes pedirlo en cualquier momento desde «Mis datos personales».'],
];

export default function CondicionesPage() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-8">
      <p className="rotulo">Antes de registrar tu negocio</p>
      <h1 className="mt-2 text-3xl font-semibold text-vino-900">Condiciones del servicio</h1>
      <p className="mt-3 rounded-xl bg-sol-300/30 p-4 text-sm">Versión preliminar, pendiente de revisión legal.</p>
      {SECCIONES.map(([t, d], i) => (
        <section key={t} className="mt-6">
          <h2 className="text-lg font-semibold">{i + 1}. {t}</h2>
          <p className="mt-1 leading-relaxed">{d}</p>
        </section>
      ))}
      <p className="mt-6 text-sm">El uso de tus datos se explica en la <Link href="/privacidad" className="font-semibold text-vino-700 underline">política de privacidad</Link>.</p>
      <form action={aceptarCondiciones} className="tarjeta mt-6 space-y-4 p-5">
        <label className="flex gap-2 text-sm font-medium"><input type="checkbox" name="acepto" required /> He leído y acepto las condiciones del servicio.</label>
        <button className="boton w-full">Continuar al registro</button>
      </form>
    </main>
  );
}
