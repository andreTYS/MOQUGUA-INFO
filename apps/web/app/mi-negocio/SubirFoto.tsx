'use client';

import { useState, useTransition } from 'react';
import { ImagePlus } from 'lucide-react';
import { subirFoto } from './acciones';

// Reduce la foto en el celular antes de enviarla: ahorra datos móviles.
async function reducir(archivo: File) {
  const imagen = await createImageBitmap(archivo);
  const escala = Math.min(1, 1600 / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  lienzo.getContext('2d')!.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  return new Promise<Blob>((ok, mal) => lienzo.toBlob((b) => (b ? ok(b) : mal()), 'image/jpeg', 0.85));
}

export function SubirFoto({ id }: { id: string }) {
  const [enviando, iniciar] = useTransition();
  const [aviso, setAviso] = useState('');

  async function elegir(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    e.target.value = '';
    if (!archivo) return;
    setAviso('');
    let foto: Blob;
    try {
      foto = await reducir(archivo);
    } catch {
      return setAviso('No se pudo leer esa imagen. Prueba con una foto JPG o PNG.');
    }
    const datos = new FormData();
    datos.set('id', id);
    datos.set('foto', foto);
    iniciar(() => subirFoto(datos));
  }

  return (
    <div>
      <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-arena-200 text-xs font-semibold text-vino-700">
        <ImagePlus className="h-6 w-6" aria-hidden="true" />
        {enviando ? 'Subiendo...' : 'Agregar'}
        <input type="file" accept="image/*" onChange={elegir} disabled={enviando} className="sr-only" />
      </label>
      {aviso && <p role="alert" className="mt-1 text-xs text-red-700">{aviso}</p>}
    </div>
  );
}
