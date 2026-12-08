'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { ffMemoryUploadUrls, submitFFMemory } from '@/app/foreverfan-actions';
import { browserClient } from '@/lib/supabase/browser';

const MAX_FILES = 4;
const MAX_MB = 8;
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];

export function MemoryForm() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const input = useRef<HTMLInputElement>(null);

  const add = (list: FileList | null) => {
    if (!list) return;
    const next = [...files];
    for (const f of Array.from(list)) {
      if (!TYPES.includes(f.type)) { setMessage('Solo se aceptan fotografías JPG, PNG, WEBP o HEIC.'); continue; }
      if (f.size > MAX_MB * 1024 * 1024) { setMessage(`Cada foto debe pesar menos de ${MAX_MB} MB.`); continue; }
      if (next.length < MAX_FILES) next.push(f);
    }
    setFiles(next);
    if (input.current) input.current.value = '';
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setMessage(null);
    setErrors({});
    try {
      let photos: string[] = [];
      if (files.length) {
        const res = await ffMemoryUploadUrls(files.map((f) => f.type));
        if (!res.ok) throw new Error(res.message);
        const db = browserClient();
        for (const [i, u] of res.uploads.entries()) {
          const { error } = await db.storage.from('ff-privado').uploadToSignedUrl(u.path, u.token, files[i], { contentType: files[i].type });
          if (error) throw new Error('No se pudo subir una de las fotos. Intenta de nuevo.');
        }
        photos = res.uploads.map((u) => u.path);
      }
      const res = await submitFFMemory({
        name: String(fd.get('name') ?? ''),
        email: String(fd.get('email') ?? ''),
        place: String(fd.get('place') ?? ''),
        title: String(fd.get('title') ?? ''),
        story: String(fd.get('story') ?? ''),
        sitio_web: String(fd.get('sitio_web') ?? ''),
        publish_consent: fd.get('publish_consent') === 'on',
        rights_consent: fd.get('rights_consent') === 'on',
        photos,
      });
      if (res.ok) setDone(res.message ?? '¡Gracias!');
      else {
        setMessage(res.message ?? 'Revisa los datos.');
        setErrors(res.errors ?? {});
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Algo salió mal. Intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div role="status" className="rounded-3xl bg-white p-10 text-center shadow-tarjeta">
        <p className="font-script text-[44px] leading-none text-rosa-500">¡Gracias!</p>
        <p className="mt-4 text-[18px] text-tinta-700">{done}</p>
      </div>
    );
  }

  const err = (k: string) => errors[k] && <p className="mt-1 text-[14px] text-rosa-700">{errors[k]}</p>;

  return (
    <form onSubmit={onSubmit} className="grid gap-5 rounded-3xl bg-white p-6 shadow-tarjeta sm:p-8" noValidate>
      <input type="text" name="sitio_web" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="m-name" className="etiqueta">Tu nombre</label>
          <input id="m-name" name="name" required className="campo" autoComplete="given-name" />
          {err('name')}
        </div>
        <div>
          <label htmlFor="m-email" className="etiqueta">Correo electrónico <span className="font-normal opacity-60">(privado, no se publica)</span></label>
          <input id="m-email" name="email" type="email" required className="campo" autoComplete="email" />
          {err('email')}
        </div>
        <div>
          <label htmlFor="m-place" className="etiqueta">Ciudad o país</label>
          <input id="m-place" name="place" className="campo" />
        </div>
        <div>
          <label htmlFor="m-title" className="etiqueta">Título de tu recuerdo</label>
          <input id="m-title" name="title" required maxLength={120} className="campo" placeholder="Ej.: Mi primer casete" />
          {err('title')}
        </div>
      </div>
      <div>
        <label htmlFor="m-story" className="etiqueta">Tu historia</label>
        <textarea id="m-story" name="story" required rows={5} maxLength={3000} className="campo" placeholder="¿Qué significa para ti? ¿Cómo lo conseguiste? ¿Con quién lo viviste?" />
        {err('story')}
      </div>

      <div>
        <span className="etiqueta">Fotografías <span className="font-normal opacity-60">(hasta {MAX_FILES}, máx. {MAX_MB} MB c/u)</span></span>
        <div className="mt-1 flex flex-wrap gap-3">
          {files.map((f, i) => (
            <div key={i} className="relative h-24 w-24 overflow-hidden rounded-xl bg-rosa-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={URL.createObjectURL(f)} alt="" className="h-full w-full object-cover" />
              <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label="Quitar foto" className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-white/90 text-ciruela-700">
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
          {files.length < MAX_FILES && (
            <button type="button" onClick={() => input.current?.click()} className="grid h-24 w-24 place-items-center rounded-xl border-2 border-dashed border-rosa-300 text-rosa-500 hover:bg-rosa-50">
              <ImagePlus className="h-7 w-7" strokeWidth={1.5} />
              <span className="sr-only">Agregar fotos</span>
            </button>
          )}
        </div>
        <input ref={input} type="file" accept={TYPES.join(',')} multiple className="hidden" onChange={(e) => add(e.target.files)} />
      </div>

      <div className="grid gap-3 border-t border-rosa-100 pt-5 text-[15px] text-tinta-700">
        <label className="flex items-start gap-3">
          <input type="checkbox" name="publish_consent" required className="mt-1 h-4 w-4 accent-ciruela-700" />
          <span>Autorizo que Forever Fan publique mi nombre, mi historia y mis fotos en su sitio y redes, según la <Link href="/foreverfan/terminos" target="_blank" className="text-rosa-700 underline underline-offset-4">autorización de publicación</Link>.</span>
        </label>
        <label className="flex items-start gap-3">
          <input type="checkbox" name="rights_consent" required className="mt-1 h-4 w-4 accent-ciruela-700" />
          <span>Confirmo que las fotos son mías o que tengo permiso para compartirlas.</span>
        </label>
        {err('consents')}
      </div>

      {message && <p role="alert" className="rounded-xl bg-rosa-50 px-4 py-3 text-[15px] text-rosa-700">{message}</p>}
      <button type="submit" disabled={busy} className="btn-primario justify-self-start px-8">
        {busy ? 'Enviando…' : 'Comparte tu recuerdo'}
      </button>
      <p className="text-[13px] text-tinta-700/80">Revisamos cada recuerdo antes de publicarlo. Nunca mostramos tu correo.</p>
    </form>
  );
}
