'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { browserClient } from '@/lib/supabase/browser';

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setPending(true);
    setError(null);
    const { error } = await browserClient().auth.signInWithPassword({ email: String(fd.get('email')), password: String(fd.get('password')) });
    setPending(false);
    if (error) return setError('Correo o contraseña incorrectos.');
    router.replace('/admin');
    router.refresh();
  };

  return (
    <form onSubmit={onSubmit} className="mt-6 grid gap-4">
      <div>
        <label htmlFor="email" className="etiqueta">Correo electrónico</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="campo" />
      </div>
      <div>
        <label htmlFor="password" className="etiqueta">Contraseña</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="campo" />
      </div>
      {error && <p role="alert" className="text-[14px] text-rosa-700">{error}</p>}
      <button className="btn-primario" disabled={pending}>{pending ? 'Ingresando…' : 'Ingresar'}</button>
    </form>
  );
}
