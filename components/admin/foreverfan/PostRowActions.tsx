'use client';

import { useTransition } from 'react';
import { deleteFFPost, setFFPostStatus } from '@/app/admin/foreverfan-actions';

export function PostRowActions({ id, status }: { id: string; status: string }) {
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        defaultValue={status}
        disabled={pending}
        onChange={(e) => start(() => setFFPostStatus(id, e.target.value))}
        className="campo w-auto py-1.5 text-[14px]"
        aria-label="Estado"
      >
        <option value="borrador">Borrador</option>
        <option value="publicado">Publicado</option>
        <option value="oculto">Oculto</option>
        <option value="archivado">Archivado</option>
      </select>
      <button
        type="button"
        disabled={pending}
        onClick={() => { if (window.confirm('¿Eliminar esta publicación? No se puede deshacer.')) start(() => deleteFFPost(id)); }}
        className="text-[14px] text-rosa-700 hover:underline"
      >
        Eliminar
      </button>
    </div>
  );
}
