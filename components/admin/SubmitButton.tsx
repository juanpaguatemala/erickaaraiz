'use client';
import { useFormStatus } from 'react-dom';

export function SubmitButton({ children = 'Guardar cambios', pendingText = 'Guardando…', className = 'btn-primario' }: { children?: React.ReactNode; pendingText?: string; className?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" className={className} disabled={pending}>{pending ? pendingText : children}</button>;
}

export function ConfirmButton({ children, message, className = 'text-[14px] text-rosa-700 hover:underline' }: { children: React.ReactNode; message: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} onClick={(e) => { if (!window.confirm(message)) e.preventDefault(); }}>
      {children}
    </button>
  );
}
