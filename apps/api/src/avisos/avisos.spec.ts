import { describe, expect, it, vi } from 'vitest';

const sendNotification = vi.fn();
vi.mock('web-push', () => ({ sendNotification, generateVAPIDKeys: () => ({ publicKey: 'pub', privateKey: 'priv' }) }));
const { AvisosService, direccionValida } = await import('./avisos.service.js');

describe('avisos', () => {
  it('solo acepta servicios de avisos conocidos', () => {
    expect(direccionValida('https://fcm.googleapis.com/fcm/send/abc')).toBe(true);
    expect(direccionValida('https://web.push.apple.com/abc')).toBe(true);
    expect(direccionValida('https://updates.push.services.mozilla.com/wpush/v2/abc')).toBe(true);
    for (const mala of ['http://fcm.googleapis.com/x', 'https://fcm.googleapis.com.malo.com/x', 'https://malofcm.googleapis.com.pe/x', 'https://169.254.169.254/', 'https://fcm.googleapis.com:8443/x', 'nada']) {
      expect(direccionValida(mala)).toBe(false);
    }
  });

  it('envía a los suscritos y borra los que ya no existen', async () => {
    const lista = [
      { id: '1', endpoint: 'https://fcm.googleapis.com/a', p256dh: 'p', auth: 'a' },
      { id: '2', endpoint: 'https://fcm.googleapis.com/b', p256dh: 'p', auth: 'a' },
    ];
    const repo = { find: vi.fn().mockResolvedValue(lista), delete: vi.fn() };
    const ajustes = { findOneBy: vi.fn().mockResolvedValue({ valor: { publicKey: 'pub', privateKey: 'priv' } }) };
    sendNotification.mockResolvedValueOnce({}).mockRejectedValueOnce({ statusCode: 410, message: 'gone' });
    await new AvisosService(repo as never, ajustes as never).enviar(['pedido:x'], { titulo: 't', texto: 'x', ruta: '/' });
    expect(sendNotification).toHaveBeenCalledTimes(2);
    expect(repo.delete).toHaveBeenCalledWith({ id: '2' });
    expect(repo.delete).toHaveBeenCalledTimes(1);
  });
});
