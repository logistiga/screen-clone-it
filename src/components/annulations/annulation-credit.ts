import type { Annulation } from '@/lib/api/annulations';

/** Only the server's saved receipt balance authorizes a new credit or refund. */
export function creditDisponible(annulation: Pick<Annulation, 'montant_disponible'>): number {
  return Math.max(0, annulation.montant_disponible ?? 0);
}
