import type { Metadata, Viewport } from 'next';
import { CartProvider } from '@/lib/cart';
import { WishlistProvider } from '@/lib/wishlist';
import '@fontsource-variable/playfair-display';
import '@fontsource-variable/playfair-display/wght-italic.css';
import '@fontsource/great-vibes';
import '@fontsource-variable/jost';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'Ericka — Belleza, hogar y estilo de vida', template: '%s | Ericka' },
  description: 'Belleza, hogar y estilo de vida. Compartiendo momentos reales.',
  openGraph: { locale: 'es_GT', type: 'website' },
};

export const viewport: Viewport = { themeColor: '#f8e9ed' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <CartProvider>
          <WishlistProvider>{children}</WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
