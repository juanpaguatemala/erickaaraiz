import type { Metadata } from 'next';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = { title: 'Ingresar al panel', robots: { index: false } };

const ERRORS: Record<string, string> = {
  permiso: 'Esta cuenta no tiene permiso de administración. Agrega el correo a la tabla admin_users en Supabase.',
  config: 'Falta configurar las variables de Supabase en Vercel.',
};

export default async function LoginPage({ searchParams }: PageProps<'/admin/login'>) {
  const { error } = await searchParams;
  return (
    <div className="grid min-h-screen place-items-center bg-rosa-50 px-5">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-suave">
        <p className="font-serif text-[34px] italic">Ericka</p>
        <h1 className="mt-1 font-sans text-[18px] font-medium">Panel administrativo</h1>
        {typeof error === 'string' && ERRORS[error] && <p role="alert" className="mt-4 rounded-xl bg-rosa-50 px-4 py-3 text-[14px] text-rosa-700">{ERRORS[error]}</p>}
        <LoginForm />
      </div>
    </div>
  );
}
