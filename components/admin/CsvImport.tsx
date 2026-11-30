'use client';

import { useActionState } from 'react';
import { importCsv, type CsvImportState } from '@/app/admin/actions';
import { SubmitButton } from './SubmitButton';

export function CsvImport() {
  const [state, action] = useActionState<CsvImportState, FormData>(importCsv, { done: false });
  return (
    <div>
      <form action={action} className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="csv" className="etiqueta">Archivo CSV</label>
          <input id="csv" name="file" type="file" accept=".csv,text/csv" required className="block text-[15px] file:mr-3 file:rounded-full file:border-0 file:bg-rosa-50 file:px-4 file:py-2 file:text-rosa-700" />
        </div>
        <SubmitButton pendingText="Importando…">Importar productos</SubmitButton>
        <a href="/plantilla-productos.csv" download className="pb-3 text-[14px] text-rosa-700 underline">Descargar plantilla</a>
      </form>
      {state.error && <p role="alert" className="mt-3 text-[14px] text-rosa-700">{state.error}</p>}
      {state.summary && (
        <div role="status" className="mt-4 rounded-xl bg-champagne-100 p-4 text-[15px]">
          <p>Se guardaron <strong>{state.summary.saved}</strong> de {state.summary.received} productos.</p>
          {state.summary.createdCategories.length > 0 && <p className="mt-1">Categorías nuevas: {state.summary.createdCategories.join(', ')}.</p>}
          {state.summary.errors.map((e) => <p key={e} className="mt-1 text-rosa-700">{e}</p>)}
        </div>
      )}
      {!!state.parseErrors?.length && (
        <details className="mt-3 text-[14px]">
          <summary className="cursor-pointer text-rosa-700">{state.parseErrors.length} fila(s) con problemas</summary>
          <ul className="mt-2 list-disc pl-5 text-tinta-700">{state.parseErrors.map((e, i) => <li key={i}>{e}</li>)}</ul>
        </details>
      )}
    </div>
  );
}
