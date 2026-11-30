'use client';

import { useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { browserClient } from '@/lib/supabase/browser';

const MAX_MB = 8;

export async function uploadToMedia(file: File, folder: string): Promise<{ url: string; path: string }> {
  if (!file.type.startsWith('image/') && !file.type.startsWith('video/') && file.type !== 'application/pdf') throw new Error('Formato no permitido.');
  const limit = file.type.startsWith('video/') ? 50 : file.type === 'application/pdf' ? 20 : MAX_MB;
  if (file.size > limit * 1024 * 1024) throw new Error(`El archivo supera ${limit} MB.`);
  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin';
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const db = browserClient();
  const { error } = await db.storage.from('media').upload(path, file, { cacheControl: '31536000', upsert: false, contentType: file.type });
  if (error) throw new Error(error.message);
  return { url: db.storage.from('media').getPublicUrl(path).data.publicUrl, path };
}

/** Campo de imagen/archivo: sube a Supabase Storage y guarda la URL en un input oculto. */
export function ImageUpload({ name, label, defaultValue = '', folder, accept = 'image/*', help }: { name: string; label: string; defaultValue?: string; folder: string; accept?: string; help?: string }) {
  const [url, setUrl] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);
  const isImage = accept.startsWith('image');

  const onFile = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      setUrl((await uploadToMedia(file, folder)).url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo subir el archivo.');
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = '';
    }
  };

  return (
    <div>
      <span className="etiqueta">{label}</span>
      <input type="hidden" name={name} value={url} />
      <div className="flex items-center gap-4">
        {url && isImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className="h-20 w-20 rounded-xl object-cover" />
        ) : url ? (
          <a href={url} target="_blank" rel="noreferrer" className="max-w-[220px] truncate text-[14px] text-rosa-700 underline">{url.split('/').pop()}</a>
        ) : (
          <div className="grid h-20 w-20 place-items-center rounded-xl border border-dashed border-beige-300 text-tinta-700/50"><ImagePlus className="h-6 w-6" /></div>
        )}
        <div className="flex flex-wrap gap-2">
          <label className="btn-suave cursor-pointer px-4 py-2 text-[14px]">
            {busy ? 'Subiendo…' : url ? 'Cambiar' : 'Subir archivo'}
            <input ref={ref} type="file" accept={accept} className="sr-only" disabled={busy} onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          {url && (
            <button type="button" className="inline-flex items-center gap-1 px-2 text-[14px] text-tinta-700 hover:text-rosa-700" onClick={() => setUrl('')}>
              <X className="h-4 w-4" /> Quitar
            </button>
          )}
        </div>
      </div>
      {help && <p className="mt-1 text-[13px] text-tinta-700/70">{help}</p>}
      {error && <p role="alert" className="mt-1 text-[14px] text-rosa-700">{error}</p>}
    </div>
  );
}
