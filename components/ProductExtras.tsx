import { ChevronDown, MessageCircle, ShieldCheck, Truck } from 'lucide-react';
import { PolicyText } from '@/components/PolicyText';
import { whatsappLink } from '@/lib/payments';
import { ENVIOS, GARANTIA } from '@/lib/policies';

/** Botón de WhatsApp para consultar disponibilidad y las políticas desplegables en la ficha del producto. */
export function ProductExtras({ productName, whatsapp }: { productName: string; whatsapp: string }) {
  return (
    <div className="mt-6 grid max-w-xl gap-3">
      {whatsapp && (
        <a
          href={whatsappLink(whatsapp, `Necesito saber disponibilidad de este producto: ${productName}`)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex max-w-sm items-center gap-3 rounded-2xl border border-rosa-200 bg-white px-4 py-3 transition-colors hover:border-ciruela-600 hover:bg-rosa-50"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#25D366]/15 text-[#128C4B]">
            <MessageCircle className="h-5 w-5" strokeWidth={1.75} />
          </span>
          <span className="leading-tight">
            <span className="block font-medium text-ciruela-800">¿Le urge la entrega?</span>
            <span className="text-[14px] text-tinta-700">Verifica disponibilidad por WhatsApp</span>
          </span>
        </a>
      )}
      <div className="mt-2 divide-y divide-rosa-100 rounded-2xl border border-rosa-100 bg-white/70">
        {[
          { policy: GARANTIA, Icon: ShieldCheck },
          { policy: ENVIOS, Icon: Truck },
        ].map(({ policy, Icon }) => (
          <details key={policy.slug} className="group">
            <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3.5 text-ciruela-800 [&::-webkit-details-marker]:hidden">
              <Icon className="h-5 w-5 text-ciruela-600" strokeWidth={1.5} />
              <span className="flex-1 font-medium">{policy.short}</span>
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
            </summary>
            <div className="max-h-[60vh] overflow-y-auto px-4 pb-5">
              <PolicyText body={policy.body} compact />
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
