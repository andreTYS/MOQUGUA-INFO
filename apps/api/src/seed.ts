import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppModule } from './app.module.js';
import { ArticuloEntity } from './hub-cultural/articulo.entity.js';
import { ContactoEmergenciaEntity } from './hub-cultural/contacto-emergencia.entity.js';

// Seed de contenido editorial inicial para el Hub Cultural (PRD secc. 4.5 y 5).
// Uso: npm run db:seed (desde la raíz del monorepo).
async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const articulos = app.get<Repository<ArticuloEntity>>(getRepositoryToken(ArticuloEntity));
  const emergencias = app.get<Repository<ContactoEmergenciaEntity>>(
    getRepositoryToken(ContactoEmergenciaEntity),
  );

  if ((await articulos.count()) === 0) {
    await articulos.save(
      articulos.create([
        {
          slug: 'cerro-baul',
          titulo: 'Cerro Baúl',
          tipo: 'historia',
          provinciaSlug: 'mariscal-nieto',
          distritoSlug: 'torata',
          contenido:
            'Cerro Baúl es un sitio arqueológico Wari (siglo VII-X d.C.) ubicado sobre una meseta rocosa en Torata. Fue un centro político y ceremonial clave del imperio Wari en el sur andino.',
        },
        {
          slug: 'museo-contisuyo',
          titulo: 'Museo Contisuyo',
          tipo: 'historia',
          provinciaSlug: 'mariscal-nieto',
          distritoSlug: 'moquegua',
          contenido:
            'El Museo Contisuyo, en la ciudad de Moquegua, reúne piezas de las culturas Tiwanaku, Wari, Chiribaya e Inca que habitaron la región.',
        },
        {
          slug: 'chiribaya',
          titulo: 'Cultura Chiribaya',
          tipo: 'historia',
          provinciaSlug: 'ilo',
          contenido:
            'Chiribaya fue una cultura pre-inca que se desarrolló en el valle costero de Ilo, reconocida por su cerámica y su adaptación a la pesca y agricultura de valle.',
        },
        {
          slug: 'volcan-ubinas',
          titulo: 'Volcán Ubinas',
          tipo: 'geografia',
          provinciaSlug: 'general-sanchez-cerro',
          distritoSlug: 'ubinas',
          contenido:
            'El Ubinas es el volcán más activo del Perú, ubicado en la provincia de General Sánchez Cerro. Su caldera y los pueblos circundantes son parte de las rutas de turismo geológico de la región.',
        },
      ]),
    );
  }

  // ⚠️ ADVERTENCIA: estos números son solo de ejemplo/placeholder para
  // probar el flujo del directorio de emergencias. NO están verificados
  // contra una fuente oficial. Reemplazar con los números reales
  // (Serenazgo/PNP/Bomberos/Hospitales de cada municipalidad) antes de
  // publicar — un número de emergencia incorrecto puede costar vidas.
  // Por eso solo se cargan si se pide con SEED_EMERGENCIAS_EJEMPLO=true.
  if (process.env.SEED_EMERGENCIAS_EJEMPLO === 'true' && (await emergencias.count()) === 0) {
    await emergencias.save(
      emergencias.create([
        { nombre: 'Serenazgo Moquegua', categoria: 'serenazgo', telefono: '053-461113', provinciaSlug: 'mariscal-nieto' },
        { nombre: 'Policía Nacional - Comisaría Moquegua', categoria: 'policia', telefono: '053-461141', provinciaSlug: 'mariscal-nieto' },
        { nombre: 'Compañía de Bomberos Moquegua', categoria: 'bomberos', telefono: '053-461333', provinciaSlug: 'mariscal-nieto' },
        { nombre: 'Hospital Regional de Moquegua', categoria: 'hospital', telefono: '053-461323', provinciaSlug: 'mariscal-nieto' },
        { nombre: 'Serenazgo Ilo', categoria: 'serenazgo', telefono: '053-481100', provinciaSlug: 'ilo' },
        { nombre: 'Hospital de Ilo', categoria: 'hospital', telefono: '053-481420', provinciaSlug: 'ilo' },
      ]),
    );
  }

  // eslint-disable-next-line no-console
  console.log('Seed del hub cultural completado.');
  await app.close();
}

await bootstrap();
