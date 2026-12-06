import { useState, useEffect, useCallback } from "react";
import { isAxiosError } from "axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useCreatePaiement, useBanques } from "@/hooks/use-commercial";
import type { PaiementData } from "@/lib/api/commercial";
import { getAvoirsClient, utiliserAvoir, type Annulation } from "@/lib/api/annulations";
import { toast } from "sonner";
import type { ExonerationData } from "@/components/shared/ExonerationTaxesSelector";
import type { PaiementModalProps, ModePaiement } from "./types";
import { getPaymentExoneration } from "./payment-exoneration";

export function usePaiementModalData({
  open,
  onOpenChange,
  documentType,
  documentId,
  documentNumero,
  montantRestant,
  clientId,
  onSuccess,
  montantHT = 0,
  exonereTva: initialExonereTva = false,
  exonereCss: initialExonereCss = false,
  tauxTva = 18,
  tauxCss = 1,
}: PaiementModalProps) {
  const [montant, setMontant] = useState<number>(montantRestant);
  const [modePaiement, setModePaiement] = useState<ModePaiement>("Espèces");
  const [banqueId, setBanqueId] = useState("");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedAvoirId, setSelectedAvoirId] = useState<number | null>(null);
  
  // État pour l'exonération
  const [exonerationData, setExonerationData] = useState<ExonerationData>({
    exonereTva: initialExonereTva,
    exonereCss: initialExonereCss,
    motif: "",
  });

  const queryClient = useQueryClient();
  const { data: banques = [], isLoading: isLoadingBanques } = useBanques();
  const createPaiement = useCreatePaiement();

  // Fetch client's available avoirs
  const { data: avoirsData, isLoading: isLoadingAvoirs } = useQuery({
    queryKey: ['avoirs-client', clientId],
    queryFn: () => clientId ? getAvoirsClient(clientId) : Promise.resolve({ avoirs: [] }),
    enabled: !!clientId && open,
  });

  const availableAvoirs = (avoirsData?.avoirs || []).filter(
    (avoir: Annulation) => avoir.solde_avoir > 0
  );
  const totalAvoirsDisponibles = availableAvoirs.reduce(
    (sum: number, avoir: Annulation) => sum + avoir.solde_avoir, 
    0
  );

  // Mutation to use avoir
  const useAvoirMutation = useMutation({
    mutationFn: ({
      avoirId,
      payload,
    }: {
      avoirId: number;
      payload: { facture_id?: number; ordre_id?: number; montant: number };
    }) => utiliserAvoir(avoirId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['factures'] });
      queryClient.invalidateQueries({ queryKey: ['ordres'] });
      queryClient.invalidateQueries({ queryKey: ['avoirs-client', clientId] });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      toast.success("Paiement par avoir enregistré avec succès");
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error: unknown) => {
      const message: unknown = isAxiosError(error) ? error.response?.data?.message : undefined;
      toast.error(typeof message === "string" ? message : "Erreur lors du paiement par avoir");
    },
  });

  const { economieExoneration, resteAPayerEffectif, isExonerationValid, payload: exonerationPayload } =
    getPaymentExoneration({ montantRestant, montantHT, tauxTva, tauxCss,
      initialExonereTva, initialExonereCss, selection: exonerationData });

  // Callback stable pour l'exonération
  const handleExonerationChange = useCallback((data: ExonerationData) => {
    setExonerationData(data);
  }, []);

  // Reset form when modal opens
  useEffect(() => {
    if (open) {
      const initialReste = montantRestant;
      setMontant(initialReste);
      setModePaiement("Espèces");
      setBanqueId("");
      setReference("");
      setNotes("");
      setSelectedAvoirId(null);
      setExonerationData({
        exonereTva: initialExonereTva,
        exonereCss: initialExonereCss,
        motif: "",
      });
    }
  }, [open, montantRestant, initialExonereTva, initialExonereCss]);

  // When switching to Avoir mode, pre-select the first available avoir
  useEffect(() => {
    if (modePaiement === "Avoir" && availableAvoirs.length > 0 && !selectedAvoirId) {
      setSelectedAvoirId(availableAvoirs[0].id);
      // Set montant to min of avoir solde and montant restant
      const maxFromAvoir = Math.min(availableAvoirs[0].solde_avoir, montantRestant);
      setMontant(maxFromAvoir);
    }
  }, [modePaiement, availableAvoirs, selectedAvoirId, montantRestant]);

  // Update montant when selecting a different avoir
  const handleAvoirChange = (avoirId: string) => {
    const id = parseInt(avoirId);
    setSelectedAvoirId(id);
    const avoir = availableAvoirs.find((a: Annulation) => a.id === id);
    if (avoir) {
      setMontant(Math.min(avoir.solde_avoir, montantRestant));
    }
  };

  const selectedAvoir = availableAvoirs.find((a: Annulation) => a.id === selectedAvoirId);
  const maxMontantAvoir = selectedAvoir ? Math.min(selectedAvoir.solde_avoir, resteAPayerEffectif) : resteAPayerEffectif;

  const handleSubmit = async () => {
    const maxPayable = modePaiement === "Avoir" ? maxMontantAvoir : resteAPayerEffectif;
    if (montant <= 0 || montant > maxPayable + 0.01) {
      return;
    }
    
    // Vérifier motif exonération
    if (modePaiement !== "Avoir" && !isExonerationValid) {
      toast.error("Le motif d'exonération est obligatoire");
      return;
    }

    if (modePaiement === "Avoir") {
      if (!selectedAvoirId) {
        toast.error("Veuillez sélectionner un avoir");
        return;
      }
      if (montant > (selectedAvoir?.solde_avoir || 0)) {
        toast.error("Le montant dépasse le solde de l'avoir");
        return;
      }

      const docId = parseInt(documentId);

      useAvoirMutation.mutate({
        avoirId: selectedAvoirId,
        payload:
          documentType === 'facture'
            ? { facture_id: docId, montant }
            : { ordre_id: docId, montant },
      });
    } else {
      const docId = parseInt(documentId);
      const paiementData: PaiementData = {
        montant,
        mode_paiement: modePaiement,
        banque_id: (modePaiement === "Chèque" || modePaiement === "Virement") && banqueId ? parseInt(banqueId) : undefined,
        reference: reference || undefined,
        notes: notes || undefined,
        ...(documentType === "facture" 
          ? { facture_id: docId } 
          : documentType === "ordre" 
            ? { ordre_id: docId } 
            : { note_debut_id: docId }),
      };

      if (documentType !== "note_debut" && exonerationPayload) {
        Object.assign(paiementData, exonerationPayload);
      }

      createPaiement.mutate(paiementData, {
        onSuccess: () => {
          onOpenChange(false);
          onSuccess?.();
        },
      });
    }
  };

  const activeBanques = (banques || []).filter(b => Boolean(b.actif));
  const isLoading = createPaiement.isPending || useAvoirMutation.isPending;

  return { montant, setMontant, modePaiement, setModePaiement, banqueId, setBanqueId,
    reference, setReference, notes, setNotes, selectedAvoirId, availableAvoirs,
    totalAvoirsDisponibles, selectedAvoir, maxMontantAvoir, handleAvoirChange,
    economieExoneration, resteAPayerEffectif, handleExonerationChange,
    isExonerationValid, handleSubmit, activeBanques, isLoading, isLoadingBanques, isLoadingAvoirs };
}
