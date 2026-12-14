import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useBanques, useMouvementsBancaires, useDeleteMouvementCaisse } from "@/hooks/use-commercial";
import { format, startOfMonth } from "date-fns";

// Par défaut : mois en cours (évite d'afficher tout l'historique)
const debutMoisCourant = () => startOfMonth(new Date());

export function useBanqueData() {
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [banqueFilter, setBanqueFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [dateDebut, setDateDebut] = useState<Date | undefined>(debutMoisCourant);
  const [dateFin, setDateFin] = useState<Date | undefined>(() => new Date());
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [showSortieModal, setShowSortieModal] = useState(false);
  const [showEntreeModal, setShowEntreeModal] = useState(false);
  const [deletingMouvement, setDeletingMouvement] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("mouvements");

  const { data: banques = [], isLoading: banquesLoading } = useBanques({ actif: true });

  const { data: mouvementsData, isLoading: mouvementsLoading, refetch: refetchDecaissements } = useMouvementsBancaires({
    search: searchTerm || undefined,
    banque_id: banqueFilter !== 'all' ? banqueFilter : undefined,
    type: typeFilter === 'entree' || typeFilter === 'sortie' ? typeFilter : undefined,
    date_debut: dateDebut ? format(dateDebut, 'yyyy-MM-dd') : undefined,
    date_fin: dateFin ? format(dateFin, 'yyyy-MM-dd') : undefined,
    page: currentPage,
    per_page: pageSize,
  });

  const deleteMouvement = useDeleteMouvementCaisse();
  const isLoading = banquesLoading || mouvementsLoading;

  // Liste et totaux calculés par le serveur sur toute la période filtrée (pas seulement la page affichée)
  const mouvements = mouvementsData?.data || [];
  const totalPages = mouvementsData?.meta?.last_page || 1;
  const totalItems = mouvementsData?.meta?.total || 0;
  const stats = mouvementsData?.stats;

  const totalSoldeBanques = banques.reduce((sum, b) => sum + (Number(b.solde) || 0), 0);
  const totalEncaissements = Number(stats?.total_encaissements) || 0;
  const totalDecaissements = Number(stats?.total_decaissements) || 0;
  const soldePeriode = totalEncaissements - totalDecaissements;
  const encaissementsCount = stats?.nombre_encaissements || 0;
  const decaissementsCount = stats?.nombre_decaissements || 0;

  const hasFilters = !!(searchTerm || banqueFilter !== "all" || typeFilter !== "all" || dateDebut || dateFin);
  const clearFilters = () => { setSearchTerm(""); setBanqueFilter("all"); setTypeFilter("all"); setDateDebut(debutMoisCourant()); setDateFin(new Date()); setCurrentPage(1); };

  const handleDeleteMouvement = async () => {
    if (!deletingMouvement) return;
    try {
      await deleteMouvement.mutateAsync(String(deletingMouvement.source_id));
      setDeletingMouvement(null);
      refetchDecaissements();
    } catch { /* handled by hook */ }
  };

  const handleViewDocument = (mouvement: any) => {
    if (mouvement.document_type === 'facture' && mouvement.document_id) navigate(`/factures/${mouvement.document_id}`);
    else if (mouvement.document_type === 'ordre' && mouvement.document_id) navigate(`/ordres/${mouvement.document_id}`);
  };

  return {
    searchTerm, setSearchTerm, banqueFilter, setBanqueFilter, typeFilter, setTypeFilter,
    dateDebut, setDateDebut, dateFin, setDateFin,
    currentPage, setCurrentPage, pageSize, setPageSize,
    showSortieModal, setShowSortieModal, showEntreeModal, setShowEntreeModal,
    deletingMouvement, setDeletingMouvement, activeTab, setActiveTab,
    banques, isLoading, mouvements, totalPages, totalItems,
    totalSoldeBanques, totalEncaissements, totalDecaissements, soldePeriode,
    encaissementsCount, decaissementsCount, hasFilters, clearFilters,
    handleDeleteMouvement, handleViewDocument, deleteMouvement, refetchDecaissements,
    navigate,
  };
}
