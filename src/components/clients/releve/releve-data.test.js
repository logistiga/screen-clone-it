import { describe, expect, it } from 'vitest';
import { prepareReleve } from './releve-data';

const data = {
  factures: [{ id: 1, numero: 'FAC-1', date_facture: '2026-11-01', montant_ttc: 1000000, montant_paye: 600000, statut: 'partielle' }],
  paiements: [{ id: 2, facture_id: 1, date: '2026-11-02', montant: 600000, reference: 'REG-2' }],
  ordres: [{ id: 3, date: '2026-11-03', montant_ttc: 900000 }], devis: [],
};
const prepare = (types = ['factures', 'paiements', 'ordres']) =>
  prepareReleve(data, new Date('2026-01-01'), new Date('2026-12-31'), types);

describe('relevé client', () => {
  it('conserve les totaux factures sans ajouter deux fois le paiement ou compter les OT', () => {
    const result = prepare();
    expect(result.totalFactures).toBe(1000000);
    expect(result.totalPaye).toBe(600000);
    expect(result.soldeFactures).toBe(400000);
    expect(result.totalPaiements).toBe(600000);
  });
  it('rattache le règlement à son document sans inventer de référence', () => {
    expect(prepare().rows.find(row => row.paiement)?.detail).toBe('FAC-1');
  });
  it('classe toutes les lignes par date et conserve les filtres de sélection', () => {
    expect(prepare().rows.map(row => row.type)).toEqual(['Facture', 'Paiement', 'Ordre de travail']);
    expect(prepare(['paiements']).rows.map(row => row.reference)).toEqual(['REG-2']);
    expect(prepare(['paiements']).totalFactures).toBe(0);
  });
});
