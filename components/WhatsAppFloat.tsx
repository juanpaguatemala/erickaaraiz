import { whatsappLink } from '@/lib/format';
import { Icon } from './SocialIcons';

export function WhatsAppFloat({ number }: { number: string }) {
  const href = whatsappLink(number, 'Hola Ericka, te escribo desde tu página.');
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#25D366] py-3 pl-3.5 pr-5 text-[15px] font-medium text-white shadow-suave transition-transform hover:scale-[1.03]"
    >
      <Icon name="whatsapp" className="h-6 w-6" />
      <span className="hidden sm:inline">Escríbeme</span>
      <span className="sr-only sm:hidden">Escribir por WhatsApp</span>
    </a>
  );
}
