import type { Client } from '@/lib/api/commercial';
import { fetchAllPaginated } from './pagination.api';

/** Complete reference list for selectors; never changes saved documents. */
export async function fetchClientOptions(search?: string): Promise<Client[]> {
  const clients = await fetchAllPaginated<Client>(
    '/clients',
    search ? { search } : {},
    500,
  );
  return clients.sort((a, b) =>
    (a.nom || `Client #${a.id}`).localeCompare(b.nom || `Client #${b.id}`, 'fr'),
  );
}