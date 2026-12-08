'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { joinFFCommunity, type FFFormState } from '@/app/foreverfan-actions';
import { FF_INTERESTS } from '@/lib/foreverfan';

const initial: FFFormState = { ok: false };

export function CommunityForm() {
  const [state, action, pending] = useActionState(joinFFCommunity, initial);
  const err = (k: string) => state.errors?.[k] && <p className="mt-1 text-[14px] text-rosa-700">{state.errors[k]}</p>;

  if (state.ok) {
    return (
      <div role="status" className="rounded-3xl bg-white p-10 text-center shadow-tarjeta">
        <p className="font-script text-[44px] leading-none text-rosa-500">¡Gracias!</p>
        <p className="mt-4 text-[18px] text-tinta-700">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-5 rounded-3xl bg-white p-6 shadow-tarjeta sm:p-10" noValidate>
      <input type="text" name="sitio_web" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <input type="hidden" name="source" value="portal" />
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="ff-name" className="etiqueta">Nombre completo</label>
          <input id="ff-name" name="full_name" required autoComplete="name" className="campo" />
          {err('full_name')}
        </div>
        <div>
          <label htmlFor="ff-email" className="etiqueta">Correo electrónico</label>
          <input id="ff-email" name="email" type="email" required autoComplete="email" className="campo" />
          {err('email')}
        </div>
        <div>
          <label htmlFor="ff-wa" className="etiqueta">WhatsApp</label>
          <input id="ff-wa" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" className="campo" placeholder="+502 0000 0000" />
          {err('whatsapp')}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="ff-country" className="etiqueta">País</label>
            <input id="ff-country" name="country" defaultValue="Guatemala" autoComplete="country-name" className="campo" />
          </div>
          <div>
            <label htmlFor="ff-city" className="etiqueta">Ciudad o depto.</label>
            <input id="ff-city" name="city" autoComplete="address-level2" className="campo" />
          </div>
        </div>
      </div>

      <fieldset>
        <legend className="etiqueta">¿Qué te interesa?</legend>
        <div className="mt-1 flex flex-wrap gap-2">
          {FF_INTERESTS.map((i) => (
            <label key={i} className="cursor-pointer">
              <input type="checkbox" name="interests" value={i} className="peer sr-only" />
              <span className="inline-block rounded-full border border-rosa-200 px-3.5 py-1.5 text-[14px] text-tinta-700 transition-colors peer-checked:border-ciruela-600 peer-checked:bg-ciruela-700 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-rosa-400">
                {i}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="ff-tickets" className="etiqueta">¿Tienes entradas para México?</label>
          <select id="ff-tickets" name="has_tickets" className="campo" defaultValue="">
            <option value="">Prefiero no decir</option>
            <option value="si">Sí, ya tengo</option>
            <option value="pendiente">Todavía no, las estoy buscando</option>
            <option value="no">No</option>
          </select>
        </div>
        <label className="flex items-start gap-3 rounded-2xl bg-rosa-50 p-4 text-[15px] text-tinta-800">
          <input type="checkbox" name="wants_travel" className="mt-1 h-4 w-4 accent-ciruela-700" /> Me interesa viajar a México con el grupo
        </label>
        <label className="flex items-start gap-3 rounded-2xl bg-rosa-50 p-4 text-[15px] text-tinta-800">
          <input type="checkbox" name="wants_gt_events" className="mt-1 h-4 w-4 accent-ciruela-700" /> Quiero participar en actividades en Guatemala
        </label>
      </div>

      <div className="grid gap-3 border-t border-rosa-100 pt-5 text-[15px] text-tinta-700">
        <label className="flex items-start gap-3">
          <input type="checkbox" name="privacy_consent" required className="mt-1 h-4 w-4 accent-ciruela-700" />
          <span>Acepto la <Link href="/foreverfan/privacidad" target="_blank" className="text-rosa-700 underline underline-offset-4">política de privacidad</Link> y autorizo el uso de mis datos para gestionar mi registro.</span>
        </label>
        {err('privacy_consent')}
        <label className="flex items-start gap-3">
          <input type="checkbox" name="marketing_consent" className="mt-1 h-4 w-4 accent-ciruela-700" />
          <span>Quiero recibir noticias, actividades y promociones de Forever Fan y Soy Ericka. (Opcional)</span>
        </label>
      </div>

      {state.message && !state.ok && <p role="alert" className="rounded-xl bg-rosa-50 px-4 py-3 text-[15px] text-rosa-700">{state.message}</p>}
      <button type="submit" disabled={pending} className="btn-primario justify-self-start px-8">
        {pending ? 'Registrando…' : 'Únete a Forever Fan'}
      </button>
    </form>
  );
}
