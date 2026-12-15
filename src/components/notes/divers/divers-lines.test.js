import { describe, expect, it } from 'vitest';
import { lignesDiversDepuisNote, payloadLignesDivers } from './divers-lines';

const note = {
  id: '176', numero: 'NDV-1', type: 'Divers', client_id: '1',
  lignes: [{ id: '578', designation: 'ABSENCE DE PHYTOSANITAIRE', reference_justificatif: '00',
    conteneur_numero: '00', date_debut: '2026-12-15', date_fin: '2026-12-15', tarif_journalier: 40000, montant_ht: 40000 }],
};

describe('modification note divers', () => {
  it('renvoie la désignation et la référence enregistrées sur la même ligne', () => {
    const [ligne] = payloadLignesDivers(lignesDiversDepuisNote(note), '2026-12-20');
    expect(ligne.id).toBe('578');
    expect(ligne.designation).toBe('ABSENCE DE PHYTOSANITAIRE');
    expect(ligne.reference_justificatif).toBe('00');
    expect(ligne.tarif_journalier).toBe(40000);
    expect(ligne.date_debut).toBe('2026-12-15');
    expect(ligne.date_fin).toBe('2026-12-15');
  });
  it('ignore un frais sans désignation ou sans montant', () => {
    const lignes = [...lignesDiversDepuisNote(note), { key: 'x', designation: '', reference: '', montant: 5000 }];
    expect(payloadLignesDivers(lignes, '2026-12-20')).toHaveLength(1);
  });
});
