import { Injectable, Logger } from '@nestjs/common';

interface ClimaCacheEntry {
  data: unknown;
  expiraEn: number;
}

// Widget meteorológico (PRD secc. 4.5 y 6.3): OpenWeatherMap con caché de
// 30-60 min por localidad. Cache en memoria para Fase 1; migrar a Redis
// cuando se incorpore (ver RNF, PRD secc. 6.2) para no perder el caché
// entre reinicios/instancias del contenedor.
const TTL_MS = 45 * 60 * 1000;

@Injectable()
export class ClimaService {
  private readonly logger = new Logger(ClimaService.name);
  private readonly cache = new Map<string, ClimaCacheEntry>();

  async obtenerClimaPorDistrito(distritoSlug: string, lat: number, lon: number) {
    const cacheKey = distritoSlug;
    const enCache = this.cache.get(cacheKey);
    if (enCache && enCache.expiraEn > Date.now()) {
      return enCache.data;
    }

    const apiKey = process.env.OPENWEATHERMAP_API_KEY;
    if (!apiKey) {
      this.logger.warn('OPENWEATHERMAP_API_KEY no configurada; devolviendo null.');
      return null;
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&lang=es&appid=${apiKey}`;
    const respuesta = await fetch(url);
    if (!respuesta.ok) {
      this.logger.error(`Error consultando OpenWeatherMap (${respuesta.status}) para ${distritoSlug}`);
      return enCache?.data ?? null;
    }

    const data = await respuesta.json();
    this.cache.set(cacheKey, { data, expiraEn: Date.now() + TTL_MS });
    return data;
  }
}
