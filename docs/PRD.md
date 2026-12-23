# Documento de Requisitos de Producto (PRD)

## Plataforma Regional Integral: moquegua.info

| Parámetro | Detalle |
|---|---|
| Versión | 1.0 |
| Fecha | Diciembre 2026 |
| Rol responsable | Arquitectura de Soluciones Informáticas |
| Dominio objetivo | https://moquegua.info |
| Estado | Borrador para revisión ejecutiva |

> Transcripción en Markdown del PDF original (`docs/PRD.pdf`), para que sea legible/buscable en el repo y por agentes de código. Ante cualquier duda, el PDF es la fuente autoritativa.

## 1. Resumen Ejecutivo y Visión del Producto

### 1.1 Visión

Convertir a moquegua.info en el ecosistema digital definitivo, repositorio oficial de consulta cotidiana y puerta de entrada turística, comercial y cultural de toda la región Moquegua (Perú). Cualquier persona —residente o visitante— podrá resolver una necesidad práctica (desde contratar un gasfitero de emergencia hasta reservar una cata en una bodega vitivinícola), descubrir la riqueza histórica y geográfica de cada localidad, y entretenerse ganando beneficios reales en comercios locales.

### 1.2 Problema que Resuelve

Actualmente, la oferta de servicios técnicos, comercios locales, gastronomía, bodegas, transporte y atractivos turísticos de Moquegua está fragmentada entre redes sociales desactualizadas, directorios incompletos y recomendaciones boca a boca. Los turistas carecen de una fuente confiable y centralizada que integre información cultural con reservas directas, mientras que los negocios locales y trabajadores independientes tienen dificultades para digitalizarse y captar clientes de manera medible.

### 1.3 Objetivos Estratégicos

- **Cobertura Territorial Total**: mapear y estructurar la oferta y el conocimiento de las 3 provincias, 20 distritos y principales centros poblados de Moquegua.
- **Doble Propósito (Local + Turista)**: ofrecer experiencias personalizadas desde el primer clic según el perfil del visitante.
- **Adopción Rápida y Monetización Progresiva**: iniciar con registro gratuito para lograr masa crítica de proveedores y evolucionar hacia un modelo sostenible de suscripciones, comisiones transaccionales y publicidad segmentada.
- **Capitalización de Datos (CRM)**: construir una base de datos propia, limpia y legalmente conforme de clientes y proveedores para campañas de marketing de alto retorno.
- **Retención Activa (Gamificación)**: romper la estacionalidad de los directorios tradicionales mediante juegos interactivos vinculados a ofertas y cupones locales.

## 2. Alcance Geográfico y Taxonomía Territorial

La arquitectura de datos debe modelar una jerarquía geográfica estricta que permita navegar, filtrar y posicionar contenido (SEO hiperlocal) desde el nivel regional hasta el centro poblado o sector específico:

| Provincia | Distritos comprendidos | Ejemplos de centros poblados y sectores clave |
|---|---|---|
| Mariscal Nieto | Moquegua, Carumas, Cuchumbaya, Samegua, San Cristóbal, Torata, San Antonio | Chen Chen, San Francisco, Los Ángeles, Tumilaca, Yacango, Calacoa, Muylaque |
| Ilo | Ilo, El Algarrobal, Pacocha | Ciudad Nueva, Pampa Inalámbrica, Puerto de Ilo, Valle de El Algarrobal |
| General Sánchez Cerro | Omate, Chojata, Coalaque, Ichuña, La Capilla, Lloque, Matalaque, Puquina, Quinistaquillas, Ubinas, Yunga | Quinistacas, Sacohaya, Yalagua, Tonohaya, Anascapa |

> **Nota de implementación**: el resumen del documento dice "20 distritos" pero la tabla anterior lista 21 (7 + 3 + 11). Se mantuvo tal cual el documento original; confirmar con fuente oficial (INEI/RENAMU) antes de publicar si debe ser exactamente 20. Los centros poblados se listan como ejemplos a nivel de provincia — el PRD no especifica a qué distrito pertenece cada uno.

Cada entidad geográfica contará con una página dedicada (Landing Territorial) con URL amigable (ejemplo: `moquegua.info/mariscal-nieto/torata`), integrando proveedores cercanos, clima, historia y noticias de esa localidad.

## 3. Perfiles de Usuario (Personas)

- **Usuario Local (Residente)**: busca soluciones rápidas y confiables del día a día (gasfitero, electricista, panadería, mercado, peluquería, taxi, delivery, farmacia, noticias locales, eventos). Valora la rapidez, cercanía, contacto directo por WhatsApp y reputación verificada.
- **Turista (Nacional e Internacional)**: planifica su visita o ya se encuentra en la región. Busca atractivos turísticos, bodegas vitivinícolas y pisqueras, restaurantes típicos, cafeterías, hoteles, agencias/operadores turísticos, transporte interprovincial y datos culturales/climáticos. Valora mapas interactivos, itinerarios, pagos en línea seguros y soporte bilingüe (ES/EN).
- **Proveedor de Servicios o Comercio (B2B)**: desde un trabajador independiente (oficios) hasta bodegas, restaurantes, hoteles y operadores turísticos. Busca visibilidad, generación de leads/ventas, gestión sencilla de su perfil, publicación de ofertas y métricas de retorno.
- **Administrador de Plataforma (Back-Office)**: equipo operativo, comercial y editorial encargado de moderar registros, gestionar suscripciones, administrar contenido regional, configurar campañas de marketing y operar los juegos y premios.

## 4. Arquitectura Funcional Detallada

### 4.1 Portal Dual de Entrada y Motor de Búsqueda Inteligente

- **Selector de Experiencia Inicial**: al ingresar a moquegua.info, el usuario elige de forma intuitiva entre dos modos principales (con persistencia en cookies/perfil y cambio en un clic):
  - **Modo Local ("Vivo en Moquegua")**: prioriza buscador de oficios y servicios urgentes, comercios cercanos, mercados, transporte urbano, noticias del día y zona de juegos/ofertas.
  - **Modo Turista ("Visito Moquegua")**: prioriza guía de destinos, rutas temáticas (Ruta del Vino y Pisco, Ruta del Ticsani, Playas de Ilo), operadores turísticos, hospedaje, gastronomía, clima y agenda cultural.
- **Buscador Unificado y Geolocalizado**:
  - Autocompletado inteligente con tolerancia a errores ortográficos y sinónimos locales (ej. "gasfitero" / "plomero").
  - Filtros combinables: Provincia/Distrito/Centro Poblado, Categoría, Subcategoría, Calificación, Rango de Precio, Disponibilidad ("Cerca de mí", "Abierto ahora", "Atención 24h") y Aceptación de Pago en Línea.
  - Vista dual: listado de tarjetas y Mapa Interactivo con pines agrupados (clustering).

### 4.2 Directorio Integral de Productos, Servicios y Oficios

**Taxonomía de categorías (extensible)**:
- *Oficios y Hogar*: gasfitería, construcción, albañilería, electricidad, carpintería, cerrajería, técnicos de electrodomésticos, limpieza.
- *Gastronomía y Bebidas*: restaurantes, picanterías, cafeterías de especialidad, panaderías, pastelerías, bares, bodegas vitivinícolas y pisqueras.
- *Comercio y Abastecimiento*: mercados, minimarkets, ferreterías, farmacias, peluquerías, barberías, spas, tiendas de ropa, librerías.
- *Turismo y Hospitalidad*: hoteles, hospedajes, agencias de viajes, operadores turísticos, guías certificados, recorridos y experiencias, atractivos naturales y culturales.
- *Transporte y Movilidad*: empresas de transporte interprovincial, taxis seguros, movilidad turística privada, alquiler de vehículos, couriers y delivery local.
- *Servicios Profesionales y Salud*: clínicas, consultorios, veterinarias, abogados, contadores, mecánicos.

**Ficha del proveedor**:
- Información general, galería de fotos/videos, descripción, ubicación en mapa con enlace "Cómo llegar" (Google Maps / Waze), horarios de atención, métodos de pago aceptados.
- Catálogo de productos, carta/menú o lista de servicios con precios referenciales o fijos.
- Canales de contacto trackeados: botón directo a WhatsApp, llamada telefónica, redes sociales, sitio web y botón de reserva/compra en plataforma.
- Sistema de reseñas y calificaciones verificadas (1 a 5 estrellas + comentarios + fotos).

### 4.3 Estrategia de Monetización y Evolución Freemium a Ecosistema Pago

La plataforma debe soportar desde el día 1 la arquitectura de suscripciones y control de permisos por plan (Feature Flags), permitiendo operar gratis al inicio y activar el cobro de forma controlada.

| Nivel de plan | Fase 1 (lanzamiento) | Fase 2+ (ecosistema maduro) | Beneficios principales |
|---|---|---|---|
| Básico / Directorio | Gratuito | Gratuito limitado o tarifa simbólica anual | Ficha básica (nombre, categoría, distrito, teléfono, 3 fotos), aparición en búsquedas estándar |
| Profesional / Comercio | Gratuito promocional (6-12 meses) | Suscripción mensual/anual | Catálogo de productos/servicios, botón WhatsApp trackeado, galería ampliada, estadísticas de visitas, sello "Verificado", publicación de cupones |
| Premium / Destacado | Invitación a socios fundadores | Suscripción mensual/anual + comisión reducida | Posicionamiento prioritario en búsquedas, pasarela de reservas integrada, aparición en banners y zona de juegos, campañas de email/push segmentadas |
| Add-ons transaccionales | N/A | Pago por uso / comisión | Comisión (%) por ventas procesadas en pasarela, paquetes de anuncios patrocinados (CPC/CPM), patrocinio de juegos/trivias |

Al acercarse el fin del periodo gratuito, el sistema enviará reportes automáticos de valor al proveedor (ej. "Este mes recibiste 145 clics a WhatsApp y 1,200 visitas en moquegua.info") junto con un enlace de pago para mantener los beneficios activos.

### 4.4 Sistema Híbrido de Pagos y Transacciones

- **Modalidad A: pago a través de la plataforma (pasarela integrada)**
  - Integración con pasarelas locales líderes en Perú (Culqi, Niubiz, Izipay o Mercado Pago) permitiendo cobros con tarjetas Visa/Mastercard/Amex, billeteras digitales (Yape, Plin mediante QR/código de aprobación) y PagoEfectivo.
  - Flujo de compra/reserva (ej. tours, entradas a catas, servicios con tarifa fija, productos en stock) con generación automática de orden, comprobante de reserva (código QR) y notificación simultánea al cliente y proveedor.
  - Gestión de liquidaciones (payouts) a proveedores descontando la comisión de la plataforma, con soporte para retención temporal (escrow ligero) en reservas turísticas para proteger al consumidor.
  - Facturación electrónica automatizada (integración vía API con OSE/PSE autorizado por SUNAT) para las suscripciones y comisiones cobradas por moquegua.info.
- **Modalidad B: pago directo al proveedor (sin intermediación)**
  - El usuario contacta al proveedor vía WhatsApp, llamada o visita presencial y acuerda el pago directamente (efectivo, Yape/Plin directo, transferencia).
  - La plataforma registra el evento de intención (clic en WhatsApp/teléfono) para métricas del proveedor y dispara posteriormente una solicitud opcional de calificación del servicio.

### 4.5 Hub de Conocimiento Regional (Portal Editorial e Informativo)

Sección de alto valor informativo y motor de tráfico orgánico (SEO), estructurada por localidad y temática:

- **Historia y Patrimonio**: reseñas históricas por provincia y distrito, monumentos, museos, personajes ilustres y sitios arqueológicos (ej. Cerro Baúl, Museo Contisuyo, Chiribaya).
- **Geografía y Naturaleza**: relieve (costa, valles interandinos, cordillera y volcanes como Ubinas y Ticsani), altitud, distancias y rutas de acceso.
- **Clima en Tiempo Real**: widget meteorológico actualizado por zona (costa en Ilo, valle en Moquegua/Torata, sierra alta en Omate/Ubinas/Ichuña) con recomendaciones de vestimenta para turistas.
- **Noticias y Actualidad**: portal de noticias regionales verificadas, alertas viales, avisos de servicios públicos y oportunidades locales.
- **Calendario de Festividades y Eventos**: agenda filtrable (aniversarios, vendimias, fiestas patronales, ferias gastronómicas, conciertos) con opción "Agregar a mi calendario".
- **Datos Curiosos y Cultura Viva**: cápsulas breves, gastronomía típica (cuy frito, patasca, dulces moqueguanos, damasco, palta, piscos y vinos), modismos y tradiciones.

### 4.6 Espacio de Gamificación y Zona de Juegos

Módulo diseñado para generar visitas recurrentes, viralidad y conversión hacia los comercios asociados:

- **Catálogo inicial de juegos interactivos (HTML5 / web-native)**:
  - *Trivia "Conoce Moquegua"*: preguntas diarias/semanales sobre historia, geografía, gastronomía y cultura regional con tabla de clasificación (ranking).
  - *Ruleta de Premios Regional*: giros diarios o semanales para usuarios registrados que otorgan puntos o cupones instantáneos.
  - *Desafío "Ruta del Explorador" (check-in / pasaporte digital)*: escaneo de códigos QR en atractivos turísticos, bodegas o comercios aliados para desbloquear insignias y premios mayores.
  - *Juegos casuales temáticos*: memoria de atractivos turísticos, rompecabezas de paisajes de Moquegua o "Raspa y Gana" en campañas especiales (ej. Semana de Moquegua, Vendimia).
- **Motor de puntos y cupones (rewards engine)**:
  - Los usuarios acumulan puntos ("Moquegua Coins" o "Soles de Oro") canjeables por cupones de descuento (ej. 15% en cafeterías, 2×1 en degustaciones, descuento en peluquerías) patrocinados por los proveedores.
  - Validación antifraude en punto de venta mediante código QR único de un solo uso escaneado desde la app/panel del proveedor.

### 4.7 CRM, Captura de Datos y Marketing Automation

- **Repositorio centralizado de datos**:
  - *Base de clientes*: nombre, correo, teléfono/WhatsApp, distrito de residencia, tipo de usuario (local/turista), intereses (categorías visitadas), historial de juegos/cupones y compras.
  - *Base de proveedores*: razón social/nombre comercial, RUC/DNI, representante, categoría, ubicación, plan actual, historial de facturación y métricas de rendimiento.
- **Cumplimiento legal (Ley N° 29733 - Perú)**:
  - Registro granular de consentimientos (Términos y Condiciones, Política de Privacidad, Opt-in específico para comunicaciones comerciales vía Email/WhatsApp/SMS) con fecha, hora e IP.
  - Mecanismo de autogestión para derechos ARCO (Acceso, Rectificación, Cancelación y Oposición) y baja en un clic.
- **Herramientas de marketing**:
  - Segmentación dinámica de audiencias (ej. "Turistas interesados en bodegas", "Residentes de Ilo que jugaron la trivia en los últimos 30 días").
  - Exportación segura (CSV/Excel) e integración vía Webhooks/API con plataformas de email marketing (Brevo, Mailchimp), WhatsApp Business API y píxeles de retargeting (Meta Pixel, Google Ads).

### 4.8 Panel de Control Integral (Back-Office y Portal de Proveedores)

- **Panel administrativo (Super Admin / Operadores / Editores / Finanzas)**:
  - Control de acceso basado en roles (RBAC) y registro de auditoría (logs de acciones).
  - Dashboard ejecutivo en tiempo real: usuarios activos, nuevos registros, proveedores por estado, ingresos (MRR, comisiones), clics a WhatsApp, cupones canjeados y tráfico por localidad.
  - Flujo de moderación: aprobación/rechazo de nuevos proveedores, verificación de documentos y moderación de reseñas reportadas.
  - CMS Editorial: editor visual para artículos de historia, geografía, noticias, eventos y gestión de la jerarquía territorial.
  - Gestor de monetización: creación/edición de planes, facturación, conciliación de pasarela y liquidaciones a proveedores.
  - Gestor de gamificación: configuración de trivias, probabilidades de ruleta, stock de cupones y detección de fraude.
  - Módulo CRM y campañas: filtros de audiencia, envío de notificaciones push/email y gestión de banners publicitarios.
- **Portal autogestionable del proveedor**:
  - Edición de perfil, horarios, fotos y catálogo de productos/servicios.
  - Gestión de pedidos/reservas, validación de cupones QR de la zona de juegos y respuesta a reseñas.
  - Panel de analítica propia (visitas al perfil, clics a WhatsApp/llamadas, ingresos) y autogestión de su suscripción/pagos.

## 5. Funcionalidades Sugeridas por el Arquitecto (Diferenciadores de Alto Valor)

Para maximizar la adopción, confianza y rentabilidad de moquegua.info, se recomienda incorporar las siguientes capacidades estratégicas:

- **Sello de "Proveedor Verificado" (Confianza Local)**: validación automatizada de RUC mediante API de SUNAT (para negocios) y validación básica de identidad/domicilio (para oficios independientes como gasfiteros o técnicos), reduciendo la desconfianza al contratar servicios a domicilio.
- **Asistente Conversacional con IA (Concierge Regional)**: un chat inteligente entrenado con el directorio y el contenido editorial de la plataforma. Ejemplo de consultas: "Necesito un gasfitero disponible hoy en Samegua" o "Ármame un itinerario de 2 días en Moquegua que incluya bodegas de pisco y buena comida típica".
- **Aplicación Web Progresiva (PWA) con Modo Offline Parcial**: permite instalar moquegua.info en el celular sin depender de las tiendas de apps al inicio y consultar guías turísticas, mapas básicos y teléfonos de emergencia sin señal en zonas altoandinas de General Sánchez Cerro.
- **Directorio de Emergencias y Utilidad Pública**: acceso fijo y gratuito a números de Serenazgo, Policía, Bomberos, Hospitales/Postas, farmacias de turno y estado de carreteras por provincia.
- **Soporte Multi-idioma (Español / Inglés)**: traducción asistida para el "Modo Turista" y el Hub Cultural, ampliando el alcance a visitantes internacionales.
- **Botón de "Solicitar Cotización Rápida" (Lead Matching)**: permite a un usuario local describir un trabajo (ej. remodelación o catering) y recibir hasta 3 cotizaciones de proveedores verificados de esa categoría, generando una fuente adicional de ingresos (venta de leads calificados).
- **Rutas Temáticas Interactivas con Audio-Guías**: recorridos curados (ej. Centro Histórico de Moquegua, Ruta del Vino y Pisco, Malecón y Playas de Ilo) con paradas geolocalizadas y audio-guías breves.

## 6. Arquitectura Técnica y de Solución Recomendada

### 6.1 Enfoque Arquitectónico

Se recomienda una **Arquitectura Modular Monolítica (Modular Monolith) orientada a APIs** desplegada en la nube, lo suficientemente simple para acelerar el lanzamiento del MVP y lo suficientemente desacoplada para escalar módulos críticos (pagos, buscador, juegos) de forma independiente en el futuro.

### 6.2 Stack Tecnológico Sugerido

- **Frontend Web & PWA**: Next.js (React + TypeScript) con renderizado híbrido (SSR/ISR) para garantizar máximo rendimiento y posicionamiento SEO en Google para cada distrito y proveedor. Estilos con Tailwind CSS.
- **Backend / API**: Node.js (NestJS) o Python (FastAPI) con arquitectura REST/GraphQL y documentación OpenAPI.
- **Base de datos principal**: PostgreSQL con extensión PostGIS para consultas geoespaciales precisas ("proveedores a menos de 3 km").
- **Motor de búsqueda**: Meilisearch o Algolia (búsqueda instantánea tolerante a errores tipográficos y facetas rápidas).
- **Caché y colas de tareas**: Redis (caché de sesiones, rankings de juegos, rate-limiting y colas para envío de correos/notificaciones).
- **Almacenamiento multimedia y CDN**: AWS S3 o Cloudflare R2 + Cloudflare CDN (optimización automática de imágenes WebP/AVIF y protección DDoS).
- **Infraestructura**: contenedores Docker en AWS (ECS/Fargate) o Google Cloud Run, con CI/CD automatizado y backups diarios automatizados.

> Nota: André arranca este proyecto sobre su propio VPS Hostinger (Docker + Traefik), en vez de AWS/Cloud Run — ver `docker-compose.yml` y `CLAUDE.md`.

### 6.3 Integraciones Externas Clave

- **Mapas y geolocalización**: Google Maps Platform o Mapbox.
- **Pasarela de pagos**: Culqi / Niubiz / Mercado Pago Perú (soporte Tarjetas + Yape/Plin + PagoEfectivo).
- **Facturación y validación**: API de consulta RUC/DNI (SUNAT/RENIEC) + proveedor de facturación electrónica (Nubefact / Facturalo).
- **Clima**: OpenWeatherMap API (con caché cada 30-60 minutos por localidad).
- **Comunicaciones**: WhatsApp Business API (Meta), servicio SMTP transaccional (AWS SES / Resend) y Firebase Cloud Messaging (notificaciones push PWA).

## 7. Requisitos No Funcionales (RNF)

- **Rendimiento**: tiempo de carga inicial (LCP) inferior a 2.5 segundos en redes móviles 4G; respuestas de búsqueda inferiores a 300 ms.
- **Disponibilidad (SLA)**: 99.5% mínimo en Fase 1, escalando a 99.9% en fase transaccional.
- **SEO técnico y local**: URLs semánticas, sitemaps XML dinámicos por localidad/categoría, datos estructurados Schema.org (LocalBusiness, TouristAttraction, Event, Product, Review).
- **Seguridad**: cifrado TLS 1.3 en tránsito y AES-256 en reposo; cumplimiento de OWASP Top 10; cumplimiento PCI-DSS delegando la captura de tarjetas a los componentes tokenizados de la pasarela (nunca almacenar datos de tarjetas en servidores propios); autenticación segura con soporte 2FA para el panel administrativo.
- **Diseño Mobile-First y Accesibilidad**: interfaz optimizada prioritariamente para smartphones (más del 75% del tráfico local y turístico), cumpliendo estándares WCAG 2.1 nivel AA.

## 8. Roadmap de Implementación por Fases

| Fase | Horizonte estimado | Entregables principales |
|---|---|---|
| Fase 1: MVP y Masa Crítica | Meses 1-3 | Portal Dual (Local/Turista), taxonomía de 3 provincias y 20 distritos, directorio completo con registro gratuito de proveedores, buscador geolocalizado, botón WhatsApp trackeado, Hub Cultural inicial (historia, clima, emergencias), CRM base (captura con Ley 29733) y Panel Admin esencial. |
| Fase 2: Monetización y Pagos | Meses 4-6 | Activación de planes de suscripción, pasarela de pagos integrada (tarjetas/Yape/Plin), flujo de reservas y compras, sello "Proveedor Verificado" (SUNAT), portal de analítica para proveedores y automatización de facturación/cobranza. |
| Fase 3: Gamificación y Retención | Meses 7-9 | Zona de Juegos (Trivia Moquegua, Ruleta, Raspa y Gana), motor de puntos y canje de cupones QR en comercios, calendario interactivo de eventos, PWA con modo offline parcial y campañas de marketing automatizadas. |
| Fase 4: Inteligencia y Escala | Meses 10-12 | Asistente Conversacional con IA (Concierge), soporte bilingüe (Inglés), módulo de cotización rápida (Lead Matching), rutas temáticas con audio-guías y optimización avanzada de publicidad patrocinada. |

## 9. Métricas Clave de Éxito (KPIs)

- **Adquisición y cobertura**: número de proveedores activos por provincia/distrito; porcentaje de distritos cubiertos; tráfico orgánico mensual (SEO).
- **Activación y uso**: clics mensuales a WhatsApp/teléfono (leads generados); búsquedas exitosas sin resultado cero; proporción de usuarios en Modo Local vs. Modo Turista.
- **Retención y gamificación**: usuarios activos mensuales (MAU); tasa de recurrencia en la zona de juegos; tasa de canje efectivo de cupones en locales.
- **Monetización**: tasa de conversión de proveedores gratuitos a planes pagos; Ingreso Mensual Recurrente (MRR); Volumen Bruto de Mercancía (GMV) procesado en pasarela; tasa de cancelación (Churn) de proveedores.
- **Base de datos (CRM)**: crecimiento mensual de suscriptores con consentimiento marketing activo (Opt-in).

## 10. Riesgos Clave y Estrategias de Mitigación

- **Problema del "Huevo y la Gallina" (Oferta vs. Demanda)**: precargar información base de atractivos turísticos, instituciones y comercios clave antes del lanzamiento público; desplegar fuerza comercial/embajadores locales en Moquegua e Ilo para registrar gratis a los primeros 300-500 proveedores.
- **Resistencia al Cambio de Gratis a Pago**: mantener siempre un nivel básico gratuito de presencia y cobrar únicamente por herramientas que generen retorno visible (leads, reservas, posicionamiento, cupones), respaldado por reportes mensuales automáticos de resultados.
- **Datos Desactualizados de Proveedores**: recordatorios periódicos automatizados por WhatsApp/correo para confirmar vigencia de horarios y precios, más botón "Reportar información desactualizada" para la comunidad.
- **Baja Conectividad en Zonas Altoandinas (Sánchez Cerro)**: arquitectura ligera mobile-first, compresión agresiva de imágenes y soporte PWA con caché offline para guías y números de emergencia.
- **Fraude en Juegos y Cupones**: validación de cuenta por correo/SMS, límites diarios por usuario/IP y cupones con código QR único de un solo uso validado por el comercio.
