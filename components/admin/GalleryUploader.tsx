'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { addPhotos } from '@/app/admin/actions';
import type { Category } from '@/lib/types';
import { uploadToMedia } from './ImageUpload';

export function GalleryUploader({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [cat, setCat] = useState<string>(String(categories[0]?.id ?? ''));
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setError(null);
    const done: { url: string; storage_path: string; category_id: number | null }[] = [];
    const failed: string[] = [];
    for (let i = 0; i < files.length; i++) {
      setProgress(`Subiendo ${i + 1} de ${files.length}…`);
      try {
        const { url, path } = await uploadToMedia(files[i], 'galeria');
        done.push({ url, storage_path: path, category_id: cat ? Number(cat) : null });
      } catch (e) {
        failed.push(`${files[i].name}: ${e instanceof Error ? e.message : 'error'}`);
      }
    }
    if (done.length) await addPhotos(done);
    setProgress(null);
    if (failed.length) setError(`No se subieron: ${failed.join('; ')}`);
    router.refresh();
  };

  return (
    <div className="flex flex-wrap items-end gap-4">
      <div>
        <label htmlFor="up-cat" className="etiqueta">Categoría</label>
        <select id="up-cat" className="campo py-2.5" value={cat} onChange={(e) => setCat(e.target.value)}>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          <option value="">Sin categoría</option>
        </select>
      </div>
      <label className="btn-primario cursor-pointer">
        {progress ?? 'Subir fotografías'}
        <input type="file" accept="image/*" multiple className="sr-only" disabled={!!progress} onChange={(e) => { onFiles(e.target.files); e.target.value = ''; }} />
      </label>
      {error && <p role="alert" className="w-full text-[14px] text-rosa-700">{error}</p>}
    </div>
  );
}
