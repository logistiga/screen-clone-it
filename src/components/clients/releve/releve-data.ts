export type DocumentType = 'factures' | 'ordres' | 'devis' | 'paiements';

export interface ReleveDocument {
  id?: string | number;
  numero?: string;
  reference?: string;
  date?: string;
  date_facture?: string;
  montant_ttc?: number;
  montant_paye?: number;
  montant?: number;
  statut?: string;
  mode_paiement?: string;
  document_numero?: string;
  facture_id?: string | number;
  ordre_id?: string | number;
  facture?: { numero?: string };
  ordre?: { numero?: string };
}

export interface ReleveData {
  factures: ReleveDocument[];
  ordres: ReleveDocument[];
  devis: ReleveDocument[];
  paiements: ReleveDocument[];
}

export interface ReleveRow {
  date: string;
  type: string;
  reference: string;
  detail: string;
  montant: number;
  paye?: number;
  reste?: number;
  statut: string;
  paiement: boolean;
}

export const formatMontant = (montant: number) =>
  new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Math.round(montant)) + ' FCFA';

export function filterByPeriod(items: ReleveDocument[], dateField: 'date' | 'date_facture', debut: Date, fin: Date) {
  return items.filter(item => {
    if (!item[dateField]) return false;
    const date = new Date(item[dateField]).getTime();
    return date >= debut.getTime() && date <= fin.getTime();
  });
}

export function prepareReleve(data: ReleveData, debut: Date, fin: Date, types: string[]) {
  const filtered: ReleveData = {
    factures: types.includes('factures') ? filterByPeriod(data.factures, 'date_facture', debut, fin) : [],
    ordres: types.includes('ordres') ? filterByPeriod(data.ordres, 'date', debut, fin) : [],
    devis: types.includes('devis') ? filterByPeriod(data.devis, 'date', debut, fin) : [],
    paiements: types.includes('paiements') ? filterByPeriod(data.paiements, 'date', debut, fin) : [],
  };
  const labels: Record<string, string> = {
    payee: 'Payée', partielle: 'Partielle', impayee: 'Impayée', emise: 'Émise',
    annulee: 'Annulée', annule: 'Annulé', termine: 'Terminé', facture: 'Facturé',
    en_cours: 'En cours', accepte: 'Accepté', converti: 'Converti', refuse: 'Refusé',
    envoye: 'Envoyé', brouillon: 'Brouillon', expire: 'Expiré',
  };
  const rows: ReleveRow[] = [];
  for (const [key, type] of [['factures', 'Facture'], ['ordres', 'Ordre de travail'], ['devis', 'Devis']] as const) {
    for (const doc of filtered[key]) {
      const facture = key === 'factures';
      rows.push({
        date: (facture ? doc.date_facture : doc.date) ?? '', type,
        reference: doc.numero || '—', detail: doc.reference || '',
        montant: doc.montant_ttc || 0,
        paye: facture ? doc.montant_paye || 0 : undefined,
        reste: facture ? Math.round((doc.montant_ttc || 0) - (doc.montant_paye || 0)) : undefined,
        statut: labels[doc.statut ?? ''] || doc.statut || '—', paiement: false,
      });
    }
  }
  for (const payment of filtered.paiements) {
    const invoice = data.factures.find(doc => payment.facture_id != null && String(doc.id) === String(payment.facture_id));
    const order = data.ordres.find(doc => payment.ordre_id != null && String(doc.id) === String(payment.ordre_id));
    rows.push({
      date: payment.date ?? '', type: 'Paiement', reference: payment.reference || `#${payment.id ?? '—'}`,
      detail: payment.document_numero || payment.facture?.numero || invoice?.numero || payment.ordre?.numero || order?.numero || '',
      montant: payment.montant || 0, statut: payment.mode_paiement || '—', paiement: true,
    });
  }
  rows.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime() || Number(a.paiement) - Number(b.paiement));
  const totalFactures = filtered.factures.reduce((sum, doc) => sum + (doc.montant_ttc || 0), 0);
  const totalPaye = filtered.factures.reduce((sum, doc) => sum + (doc.montant_paye || 0), 0);
  return { rows, totalFactures, totalPaye, soldeFactures: totalFactures - totalPaye,
    totalPaiements: filtered.paiements.reduce((sum, doc) => sum + (doc.montant || 0), 0),
    hasFactures: filtered.factures.length > 0, hasPaiements: filtered.paiements.length > 0 };
}
