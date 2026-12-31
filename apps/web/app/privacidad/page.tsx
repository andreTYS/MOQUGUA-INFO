export const metadata = { title: 'Política de privacidad — moquegua.info' };

const SECCIONES = [
  ['Responsable', 'Moquegua Info, titular de moquegua.info.'],
  ['Pedidos de servicio', 'Tu pedido lo ven el equipo y los proveedores registrados de ese servicio en tu provincia. Ellos te envían su precio y tu WhatsApp se entrega solo al que elijas.'],
  ['Cuentas y reservas', 'Para la cuenta de puntos guardamos tu nombre, WhatsApp, clave cifrada, movimientos y cupones. En una reserva, tu nombre, WhatsApp y el detalle se comparten con el negocio elegido. La publicidad solo llega si la aceptaste y puedes darte de baja en tu cuenta.'],
  ['Qué datos recogemos', 'Los que escribes al registrar tu negocio (nombre comercial, categoría, ubicación, descripción, horarios y teléfonos de contacto), y la fecha y dirección IP de tu consentimiento.'],
  ['Para qué los usamos', 'Para publicar y moderar tu ficha en el directorio. Las comunicaciones comerciales solo se envían si marcaste esa opción por separado.'],
  ['Qué se publica', 'Los datos de la ficha aprobada son visibles para cualquier visitante, incluidos tus teléfonos de contacto.'],
  ['Pedidos de servicio', 'Si pides un servicio, guardamos tu nombre, WhatsApp y pedido y, con tu autorización, los enviamos a un máximo de 3 negocios para que te contacten. No se publican en el sitio.'],
  ['Cuentas y fotos', 'Si creas una cuenta guardamos tu correo y tu clave cifrada. Las fotos que subas se publican en tu ficha; se les quita la ubicación y otros datos ocultos. Puedes borrarlas cuando quieras.'],
  ['Avisos en el teléfono', 'Solo si los activas. Guardamos un código que da tu navegador para enviarte el aviso a través de su servicio (Google, Apple, Mozilla o Microsoft). Puedes desactivarlos cuando quieras.'],
  ['Tu ubicación', 'Solo si das permiso. Se guarda en tu teléfono y se envía al servidor únicamente para ordenar resultados por cercanía; no la asociamos a tu nombre ni la almacenamos.'],
  ['Premios', 'Si reclamas un premio guardamos tu WhatsApp y el código para que el negocio pueda entregarlo.'],
  ['Tus derechos', 'Puedes pedir acceso, rectificación, cancelación u oposición (derechos ARCO, Ley N° 29733), así como retirar tu consentimiento, escribiendo a Moquegua Info.'],
];

export default function PrivacidadPage() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-12">
      <h1 className="text-4xl font-semibold text-vino-900">Política de privacidad</h1>
      <p className="mt-3 rounded-xl bg-sol-300/30 p-4 text-sm">Versión preliminar, pendiente de revisión legal.</p>
      {SECCIONES.map(([t, d]) => (
        <section key={t} className="mt-7">
          <h2 className="text-xl font-semibold">{t}</h2>
          <p className="mt-2 leading-relaxed">{d}</p>
        </section>
      ))}
    </main>
  );
}
