'use client';

import { useTransition } from 'react';
import { approveFFMemory, deleteFFMemory, rejectFFMemory } from '@/app/admin/foreverfan-actions';

export function MemoryActions({ id, status }: { id: string; status: string }) {
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap gap-2">
      {status !== 'aprobado' && (
        <>
          <button type="button" disabled={pending} onClick={() => start(() => approveFFMemory(id))} className="btn-primario px-4 py-2 text-[14px]">
            {pending ? 'Guardando…' : 'Aprobar y publicar'}
          </button>
          <button type="button" disabled={pending} onClick={() => start(() => approveFFMemory(id, true))} className="btn-suave px-4 py-2 text-[14px]">Aprobar como destacado</button>
        </>
      )}
      {status !== 'rechazado' && (
        <button type="button" disabled={pending} onClick={() => start(() => rejectFFMemory(id))} className="btn-suave px-4 py-2 text-[14px]">
          {status === 'aprobado' ? 'Ocultar' : 'Rechazar'}
        </button>
      )}
      <button
        type="button"
        disabled={pending}
        onClick={() => { if (window.confirm('¿Eliminar este recuerdo y sus fotos? No se puede deshacer.')) start(() => deleteFFMemory(id)); }}
        className="px-2 text-[14px] text-rosa-700 hover:underline"
      >
        Eliminar
      </button>
    </div>
  );
}
