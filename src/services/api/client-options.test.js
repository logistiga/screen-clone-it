import { expect, test } from 'bun:test';
import api from '@/lib/api';
import { fetchClientOptions } from './client-options';

test('client selectors include and alphabetize clients from every server page', async () => {
  const adapter = api.defaults.adapter;
  const storage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true, value: { getItem: () => null },
  });
  const calls = [];
  api.defaults.adapter = async (config) => {
    calls.push(config.params);
    const pages = {
      1: [{ id: 1, nom: 'TOTAL MARKETING' }],
      2: [{ id: 2, nom: 'SOMIVAB GABON' }],
      3: [{ id: 3, nom: 'BATIMENTS ET SOLS' }],
    };
    return {
      config, status: 200, statusText: 'OK', headers: {},
      data: { data: pages[config.params.page], meta: { last_page: 3 } },
    };
  };
  try {
    const clients = await fetchClientOptions('GABON');
    expect(calls).toEqual([1, 2, 3].map(page => ({ search: 'GABON', page, per_page: 500 })));
    expect(clients.map(client => client.id)).toEqual([3, 2, 1]);
    expect(clients.find(client => client.id === 2)?.nom).toBe('SOMIVAB GABON');
  } finally {
    api.defaults.adapter = adapter;
    if (storage) Object.defineProperty(globalThis, 'localStorage', storage);
    else delete globalThis.localStorage;
  }
});