'use client';

import { useEffect } from 'react';
import { ffBeacon } from '@/app/foreverfan-actions';

/** Registra una visita real (una vez por sesión del navegador y por página). */
export function Beacon({ metric }: { metric: string }) {
  useEffect(() => {
    try {
      const k = `ff-v:${metric}`;
      if (window.sessionStorage.getItem(k)) return;
      window.sessionStorage.setItem(k, '1');
    } catch {
      /* sin almacenamiento: contar igual */
    }
    ffBeacon(metric).catch(() => {});
  }, [metric]);
  return null;
}
