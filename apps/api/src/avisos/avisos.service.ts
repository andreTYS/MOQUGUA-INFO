import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { generateVAPIDKeys, sendNotification } from 'web-push';
import { In, Repository } from 'typeorm';
import { AjusteEntity } from '../ajustes/ajuste.entity.js';
import { SuscripcionEntity } from './suscripcion.entity.js';

export interface Aviso {
  titulo: string;
  texto: string;
  ruta: string;
}
interface Claves {
  publicKey: string;
  privateKey: string;
}

// El servidor escribe a la dirección que manda el navegador: solo se aceptan
// los servicios de avisos conocidos, para que nadie lo use contra otra máquina.
const SERVICIOS = /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)$/;

export function direccionValida(endpoint: string) {
  try {
    const url = new URL(endpoint);
    return url.protocol === 'https:' && !url.port && !url.username && SERVICIOS.test(url.hostname);
  } catch {
    return false;
  }
}

@Injectable()
export class AvisosService {
  private readonly logger = new Logger(AvisosService.name);
  private claves?: Promise<Claves>;

  constructor(
    @InjectRepository(SuscripcionEntity) private readonly repo: Repository<SuscripcionEntity>,
    @InjectRepository(AjusteEntity) private readonly ajustes: Repository<AjusteEntity>,
  ) {}

  // Las claves se crean solas la primera vez y quedan en la base: nada que configurar.
  private async crearClaves() {
    const leer = () => this.ajustes.findOneBy({ clave: 'vapid' });
    if (!(await leer())) {
      await this.ajustes.createQueryBuilder().insert().values({ clave: 'vapid', valor: generateVAPIDKeys() }).orIgnore().execute();
    }
    return (await leer())!.valor as Claves;
  }

  private leerClaves() {
    return (this.claves ??= this.crearClaves().catch((e) => {
      this.claves = undefined;
      throw e;
    }));
  }

  async clavePublica() {
    return { publica: (await this.leerClaves()).publicKey };
  }

  async suscribir(destino: string, endpoint: string, p256dh: string, auth: string) {
    if (!direccionValida(endpoint)) throw new BadRequestException('Ese navegador no admite avisos');
    // Tope por destino: se descartan los teléfonos más antiguos.
    const otros = await this.repo.find({ where: { destino }, order: { creadoEn: 'DESC' } });
    const sobran = otros.filter((s) => s.endpoint !== endpoint).slice(4);
    if (sobran.length) await this.repo.remove(sobran);
    await this.repo.upsert({ destino, endpoint, p256dh, auth }, ['endpoint', 'destino']);
  }

  async baja(destino: string, endpoint: string) {
    await this.repo.delete({ destino, endpoint });
  }

  // Al borrar un pedido se borran sus teléfonos.
  async olvidar(destino: string) {
    await this.repo.delete({ destino });
  }

  // No se espera el envío ni se propaga el fallo: un aviso nunca frena un pedido.
  avisar(destinos: string[], aviso: Aviso) {
    void this.enviar(destinos, aviso).catch((e: Error) => this.logger.warn(`Avisos sin enviar: ${e.message}`));
  }

  async enviar(destinos: string[], aviso: Aviso) {
    if (!destinos.length) return;
    const lista = await this.repo.find({ where: { destino: In(destinos) } });
    if (!lista.length) return;
    const claves = await this.leerClaves();
    const sitio = process.env.CORS_ORIGIN?.split(',')[0]?.trim();
    const vapidDetails = { ...claves, subject: sitio?.startsWith('https://') ? sitio : 'https://moquegua.info' };
    await Promise.all(
      lista.map(async (s) => {
        try {
          await sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(aviso), { vapidDetails, TTL: 86_400, timeout: 10_000 });
        } catch (e) {
          const { statusCode, message } = e as { statusCode?: number; message: string };
          // El navegador ya no quiere avisos: se borra.
          if (statusCode === 404 || statusCode === 410) await this.repo.delete({ id: s.id });
          else this.logger.warn(`Aviso no entregado (${statusCode ?? message})`);
        }
      }),
    );
  }
}
