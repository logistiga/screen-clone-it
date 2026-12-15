import type { LigneNoteDebut, NoteDebut } from "@/lib/api/notes-debut";

export interface LigneDiversForm {
  key: string;
  id?: string;
  designation: string;
  reference: string;
  montant: number;
  dateDebut?: string;
  dateFin?: string;
}

export const nouvelleLigneDivers = (): LigneDiversForm => ({
  key: String(Date.now() + Math.random()),
  designation: "",
  reference: "",
  montant: 0,
});

export const isNoteDivers = (type?: string): boolean => (type ?? "").toLowerCase() === "divers";

/** Charge les frais enregistrés sans perdre la désignation ni le numéro de reçu. */
export function lignesDiversDepuisNote(note: NoteDebut): LigneDiversForm[] {
  const lignes = note.lignes ?? [];
  if (lignes.length === 0) return [nouvelleLigneDivers()];
  return lignes.map((l) => ({
    key: String(l.id ?? Math.random()),
    id: l.id ? String(l.id) : undefined,
    designation: l.designation || l.observations || "",
    reference: l.reference_justificatif || l.conteneur_numero || "",
    montant: Math.round(Number(l.montant_ht ?? l.tarif_journalier ?? 0)),
    dateDebut: l.date_debut || undefined,
    dateFin: l.date_fin || undefined,
  }));
}

export const lignesDiversValides = (lignes: LigneDiversForm[]): LigneDiversForm[] =>
  lignes.filter((l) => l.designation.trim() && l.montant > 0);

/** Un frais divers = une journée au montant payé, comme à la création. */
export function payloadLignesDivers(lignes: LigneDiversForm[], today: string): LigneNoteDebut[] {
  return lignesDiversValides(lignes).map((l) => {
    const date = l.dateDebut || today;
    const reference = l.reference.trim();
    return {
      id: l.id,
      designation: l.designation.trim(),
      observations: l.designation.trim(),
      reference_justificatif: reference || undefined,
      conteneur_numero: reference || undefined,
      date_debut: date,
      date_fin: date,
      tarif_journalier: Math.round(l.montant),
    };
  });
}
