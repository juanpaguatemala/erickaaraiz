'use client';

import { useActionState, useRef, useEffect } from 'react';
import { createPaymentLink, type PosState } from '@/app/admin/actions';
import { formatGTQ } from '@/lib/format';
import { PosShare } from './PosShare';
import { SubmitButton } from './SubmitButton';

export function PosForm() {
  const [state, action] = useActionState<PosState, FormData>(createPaymentLink, { ok: false, message: '' });
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      <form ref={formRef} action={action} className="grid gap-4">
        <div>
          <label htmlFor="concept" className="etiqueta">Concepto</label>
          <input id="concept" name="concept" required maxLength={120} className="campo" placeholder="Ej. Reel patrocinado – Marca X" />
        </div>
        <div>
          <label htmlFor="amount" className="etiqueta">Monto (Q)</label>
          <input id="amount" name="amount" required inputMode="decimal" className="campo text-[20px]" placeholder="0.00" />
          <p className="mt-1 text-[13px] text-tinta-700/70">Mínimo Q5.00.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="customer_name" className="etiqueta">Nombre de la clienta o marca <span className="font-normal text-tinta-700/60">(opcional)</span></label>
            <input id="customer_name" name="customer_name" maxLength={120} className="campo" />
          </div>
          <div>
            <label htmlFor="customer_phone" className="etiqueta">WhatsApp <span className="font-normal text-tinta-700/60">(opcional)</span></label>
            <input id="customer_phone" name="customer_phone" inputMode="tel" className="campo" placeholder="5555 5555" />
          </div>
        </div>
        <div>
          <label htmlFor="note" className="etiqueta">Nota interna <span className="font-normal text-tinta-700/60">(opcional, no la ve la clienta)</span></label>
          <input id="note" name="note" maxLength={500} className="campo" />
        </div>
        {!state.ok && state.message && <p role="alert" className="rounded-xl bg-rosa-50 px-4 py-3 text-[14px] text-rosa-700">{state.message}</p>}
        <div><SubmitButton pendingText="Creando link…">Crear link de cobro</SubmitButton></div>
      </form>

      <div className="rounded-2xl border border-dashed border-rosa-200 bg-rosa-50/60 p-6">
        {state.ok && state.link ? (
          <div role="status">
            <p className="text-[14px] font-medium text-emerald-700">Link listo para enviar</p>
            <p className="mt-2 font-serif text-[32px] text-ciruela-800">{formatGTQ(state.link.amount)}</p>
            <p className="text-tinta-700">{state.link.concept}{state.link.customerName ? ` · ${state.link.customerName}` : ''}</p>
            <p className="mt-4 break-all rounded-xl bg-white px-4 py-3 text-[13px] text-tinta-700">{state.link.url}</p>
            <div className="mt-4">
              <PosShare url={state.link.url} concept={state.link.concept} amount={state.link.amount} name={state.link.customerName} phone={state.link.customerPhone} />
            </div>
          </div>
        ) : (
          <div className="grid h-full place-items-center text-center text-[15px] text-tinta-700">
            <p>Llena el concepto y el monto, y toca <strong>Crear link de cobro</strong>.<br />Aquí aparecerá el link para copiarlo o mandarlo por WhatsApp.</p>
          </div>
        )}
      </div>
    </div>
  );
}
