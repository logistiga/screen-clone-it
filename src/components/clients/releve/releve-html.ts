import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { Client } from '@/lib/api/commercial';
import { formatMontant, prepareReleve, type ReleveData } from './releve-data';
import './releve.css';

export interface ReleveHtmlOptions extends ReleveData {
  client: Client;
  dateDebut: Date;
  dateFin: Date;
  selectedTypes: string[];
}

const escape = (value: string | number) => String(value).replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char);
const money = (value?: number) => value === undefined ? '—' : formatMontant(value);

export function generatePdfHtml(options: ReleveHtmlOptions) {
  const { client, dateDebut, dateFin } = options;
  const result = prepareReleve(options, dateDebut, dateFin, options.selectedTypes);
  const { totalFactures, totalPaye, soldeFactures } = result;
  const rows = result.rows.map(row => `<tr class="${row.paiement ? 'statement-payment' : ''}">
    <td class="statement-date">${escape(new Date(row.date).toLocaleDateString('fr-FR'))}</td>
    <td>${escape(row.type)}</td>
    <td><strong>${escape(row.reference)}</strong>${row.detail ? `<small>${escape(row.detail)}</small>` : ''}</td>
    <td class="statement-number ${row.paiement ? 'statement-credit' : ''}">${money(row.montant)}</td>
    <td class="statement-number statement-credit">${money(row.paye)}</td>
    <td class="statement-number">${money(row.reste)}</td>
    <td>${escape(row.statut)}</td>
  </tr>`).join('');
  return `<article class="client-statement">
    <header class="statement-header">
      <img src="${window.location.origin}/images/logo-logistiga.png" alt="LOGISTIGA" />
      <div><h1>RELEVÉ DE COMPTE</h1><p>Du ${format(dateDebut, 'dd MMMM yyyy', { locale: fr })} au ${format(dateFin, 'dd MMMM yyyy', { locale: fr })}</p></div>
      <p class="statement-generated">Édité le ${format(new Date(), 'dd/MM/yyyy')}<br>${format(new Date(), 'HH:mm')}</p>
    </header>
    <section class="statement-client">
      <div><span>CLIENT</span><h2>${escape(client.nom)}</h2>
        ${client.email ? `<p>${escape(client.email)}</p>` : ''}${client.telephone ? `<p>${escape(client.telephone)}</p>` : ''}</div>
      <div>${client.adresse ? `<p>${escape(client.adresse)}</p>` : ''}<p>${escape([client.ville, client.pays].filter(Boolean).join(', '))}</p></div>
    </section>
    <section class="statement-summary">
      <div><span>Total facturé</span><strong>${money(totalFactures)}</strong></div>
      <div><span>Total payé sur factures</span><strong class="statement-credit">${money(totalPaye)}</strong></div>
      <div><span>Solde dû sur factures</span><strong>${money(soldeFactures)}</strong></div>
    </section>
    <div class="statement-table-heading"><h2>Détail des documents et règlements</h2><span>${result.rows.length} ligne${result.rows.length > 1 ? 's' : ''} · FCFA</span></div>
    <table aria-label="Documents et règlements du client">
      <colgroup><col class="statement-col-date"><col class="statement-col-type"><col class="statement-col-reference"><col class="statement-col-amount"><col class="statement-col-paid"><col class="statement-col-due"><col class="statement-col-status"></colgroup>
      <thead><tr><th>Date</th><th>Type</th><th>Numéro / référence</th><th class="statement-number">TTC / montant</th><th class="statement-number">Payé</th><th class="statement-number">Reste</th><th>Statut / mode</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="7" class="statement-empty">Aucun document pour cette période.</td></tr>'}</tbody>
      <tfoot>
        ${result.hasFactures ? `<tr><td colspan="3">Totaux factures</td><td class="statement-number">${money(totalFactures)}</td><td class="statement-number statement-credit">${money(totalPaye)}</td><td class="statement-number">${money(soldeFactures)}</td><td></td></tr>` : ''}
        ${result.hasPaiements ? `<tr><td colspan="3">Règlements de la période</td><td class="statement-number statement-credit">${money(result.totalPaiements)}</td><td colspan="3"></td></tr>` : ''}
      </tfoot>
    </table>
    <p class="statement-note">Les règlements détaillent les paiements ; ils ne s’ajoutent pas aux totaux des factures. Les devis et ordres ne sont pas inclus dans le solde dû.</p>
    <footer class="statement-footer">
      <strong>LOGISTIGA SAS au Capital: 218 000 000 F CFA – Siège Social : Owendo SETRAG – (GABON)</strong>
      <p>Tel : (+241) 01 70 42 30 / 01 70 56 76 – B.P.: 18 486 – NIF : 743 107 W – RCCM : 2016B20135</p>
      <p>Email : info@logistiga.com – Site web : www.logistiga.com</p>
      <p>Compte BGFI N°: 40003 04140 41041658011 78 – Compte UGB N°: 40002 00043 90000338691 84</p>
    </footer>
  </article>`;
}
