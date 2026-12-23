import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getEstado() {
    return { servicio: 'moquegua.info API', estado: 'ok' };
  }
}
