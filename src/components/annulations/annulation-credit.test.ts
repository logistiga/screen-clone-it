import { describe, test } from 'node:test';
import { strict as assert } from 'node:assert';
import { creditDisponible } from './annulation-credit';

describe('crédit client à l’annulation', () => {
  test('aucun paiement ne permet aucun remboursement', () => {
    assert.equal(creditDisponible({ montant_disponible: 0 }), 0);
  });
  test('une avance ne donne que le montant restant disponible', () => {
    assert.equal(creditDisponible({ montant_disponible: 200000 }), 200000);
  });
  test('un ancien document sans preuve ne reçoit aucun crédit reconstruit', () => {
    assert.equal(creditDisponible({}), 0);
  });
});
