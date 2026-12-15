import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, Save, Loader2 } from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import type { NoteDebut } from "@/lib/api/notes-debut";
import { useClients } from "@/hooks/use-commercial";
import { useUpdateNoteDebut } from "@/hooks/use-notes-debut";
import {
  type LigneDiversForm, lignesDiversDepuisNote, lignesDiversValides, nouvelleLigneDivers, payloadLignesDivers,
} from "./divers-lines";

interface ClientOption { id: number | string; nom: string }

const formatMontant = (value: number) =>
  new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(Math.round(value));

export function ModifierNoteDivers({ note }: { note: NoteDebut }) {
  const navigate = useNavigate();
  const updateMutation = useUpdateNoteDebut();
  const { data: clientsResponse } = useClients({ per_page: 1000 });
  const clients: ClientOption[] = clientsResponse?.data || [];
  const [clientId, setClientId] = useState(String(note.client_id || ""));
  const [description, setDescription] = useState(note.description || note.notes || "");
  const [lignes, setLignes] = useState<LigneDiversForm[]>(() => lignesDiversDepuisNote(note));

  const updateLigne = (key: string, field: "designation" | "reference" | "montant", value: string | number) =>
    setLignes((prev) => prev.map((l) => (l.key === key ? { ...l, [field]: value } : l)));

  const montantTotal = lignesDiversValides(lignes).reduce((acc, l) => acc + Math.round(l.montant), 0);

  const handleSubmit = async () => {
    if (!clientId) return void toast.error("Veuillez sélectionner un client");
    if (lignesDiversValides(lignes).length === 0) {
      return void toast.error("Ajoutez au moins un frais avec une désignation et un montant");
    }
    try {
      await updateMutation.mutateAsync({
        id: String(note.id),
        data: {
          client_id: clientId,
          type: "Divers",
          description: description || undefined,
          lignes: payloadLignesDivers(lignes, new Date().toISOString().slice(0, 10)),
        },
      });
      navigate(`/notes-debut/${note.id}`);
    } catch {
      // Erreur affichée par le hook
    }
  };

  return (
    <MainLayout title={`Modifier ${note.numero}`}>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Button type="button" variant="ghost" size="icon" onClick={() => navigate(`/notes-debut/${note.id}`)}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-semibold">Modifier {note.numero}</h1>
              <p className="text-muted-foreground">Note de débit divers — frais refacturés sans taxes</p>
            </div>
          </div>
          <Button onClick={handleSubmit} disabled={updateMutation.isPending}>
            {updateMutation.isPending
              ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Enregistrement...</>
              : <><Save className="h-4 w-4 mr-2" />Enregistrer</>}
          </Button>
        </div>

        <Card>
          <CardHeader><CardTitle>Informations générales</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Client *</Label>
              <Select value={clientId} onValueChange={setClientId}>
                <SelectTrigger><SelectValue placeholder="Sélectionner un client" /></SelectTrigger>
                <SelectContent>
                  {clients.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.nom}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Objet / mission</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Frais à refacturer</CardTitle>
            <Button size="sm" onClick={() => setLignes((p) => [...p, nouvelleLigneDivers()])}>
              <Plus className="h-4 w-4 mr-2" />Ajouter un frais
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {lignes.map((ligne, index) => (
              <div key={ligne.key} className="border rounded-lg p-4 space-y-4 bg-muted/30">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Frais {index + 1}</span>
                  {lignes.length > 1 && (
                    <Button variant="ghost" size="icon" className="text-destructive" aria-label={`Supprimer le frais ${index + 1}`}
                      onClick={() => setLignes((p) => p.filter((l) => l.key !== ligne.key))}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor={`designation-${ligne.key}`}>Désignation *</Label>
                    <Input id={`designation-${ligne.key}`} maxLength={255} value={ligne.designation}
                      onChange={(e) => updateLigne(ligne.key, "designation", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`reference-${ligne.key}`}>N° reçu / référence</Label>
                    <Input id={`reference-${ligne.key}`} maxLength={50} value={ligne.reference}
                      onChange={(e) => updateLigne(ligne.key, "reference", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`montant-${ligne.key}`}>Montant payé (FCFA) *</Label>
                    <Input id={`montant-${ligne.key}`} type="number" min={0} value={ligne.montant || ""}
                      onChange={(e) => updateLigne(ligne.key, "montant", Number(e.target.value))} />
                  </div>
                </div>
              </div>
            ))}
            <div className="flex justify-end pt-4 border-t">
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Total à refacturer (sans TVA ni CSS)</p>
                <p className="text-2xl font-bold">{formatMontant(montantTotal)} FCFA</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
