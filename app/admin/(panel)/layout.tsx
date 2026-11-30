import type { Metadata } from 'next';
import Link from 'next/link';
import { signOut } from '@/app/admin/actions';
import { AdminNav } from '@/components/admin/AdminNav';
import { requireAdmin } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Panel', robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();
  return (
    <div className="min-h-screen bg-beige-50 lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-beige-100 bg-white lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between p-5 lg:block">
          <Link href="/admin" className="font-serif text-[28px] italic">Ericka</Link>
          <Link href="/" target="_blank" className="text-[14px] text-rosa-700 hover:underline lg:mt-1 lg:block">Ver sitio</Link>
        </div>
        <AdminNav />
        <div className="hidden p-5 text-[13px] text-tinta-700 lg:block">
          <p className="truncate">{user.email}</p>
          <form action={signOut}><button className="mt-1 text-rosa-700 hover:underline">Cerrar sesión</button></form>
        </div>
      </aside>
      <div className="min-w-0 p-5 sm:p-8 lg:p-10">{children}</div>
    </div>
  );
}
