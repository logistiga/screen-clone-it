import { RecupererBonButton } from "./RecupererBonButton";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Wrench, CheckCircle2, Clock, AlertTriangle, RefreshCw, Wallet,
  ShoppingCart, Coins, Ban, XCircle, Receipt, Hash,
} from "lucide-react";
import { formatMontant } from "@/data/mockData";
import { fetchCaisseAttenteList } from "@/services/api";
import { TablePagination } from "@/components/TablePagination";
import { DocumentFilters, DocumentLoadingState } from "@/components/shared/documents";
import { PrimeEnAttente, GarageItem, AttenteListResponse, statutFilterOptions, itemVariants } from "./types";

export function GaragePrimesSubTable({ onDecaisser, onRefuser }: { onDecaisser: (prime: PrimeEnAttente) => void; onRefuser: (prime: PrimeEnAttente) => void }) {
  const [search, setSearch] = useState("");
  const [statut, setStatut] = useState("a_decaisser");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const { data, isLoading } = useQuery({
    queryKey: ['caisse-garage-primes', page, pageSize, search, statut],
    queryFn: () => {
      const params: Record<string, string | number> = { page, per_page: pageSize, statut };
      if (search) params.search = search;
      return fetchCaisseAttenteList<AttenteListResponse<GarageItem>>('GARAGE_PRIME', params);
    },
  });

  const items: GarageItem[] = (data?.data || []).map((item: GarageItem) => ({
    ...item,
    source: 'GARAGE_PRIME' as const,
  }));
  const totalPages = data?.meta?.last_page || 1;
  const totalCount = data?.meta?.total || 0;
  const hasFilters = !!search || statut !== 'a_decaisser';

  if (isLoading) return <DocumentLoadingState message="Chargement des primes garage..." />;

  return (
    <div className="space-y-4">
      <DocumentFilters
        searchTerm={search}
        onSearchChange={(v) => { setSearch(v); setPage(1); }}
        searchPlaceholder="Rechercher (N° prime, mécanicien, intervention)..."
        statutFilter={statut}
        onStatutChange={(v) => { setStatut(v); setPage(1); }}
        statutOptions={statutFilterOptions}
      />

      <Card className="border-border/50 overflow-hidden">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Coins className="h-5 w-5 text-primary" />
            Primes Garage (Mécaniciens)
            <Badge variant="secondary" className="ml-2">{totalCount}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent bg-muted/50">
                  <TableHead>N° Prime</TableHead>
                  <TableHead>Mécaniciens</TableHead>
                  <TableHead>N° Intervention</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-16 text-center text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <Wallet className="h-8 w-8 opacity-50" />
                        <p>Aucune prime garage trouvée</p>
                        {hasFilters && (
                          <Button variant="link" onClick={() => { setSearch(""); setStatut("a_decaisser"); setPage(1); }} className="text-primary">
                            Réinitialiser les filtres
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item, index) => (
                    <motion.tr
                      key={item.id}
                      variants={itemVariants}
                      initial="hidden"
                      animate="visible"
                      transition={{ delay: index * 0.03 }}
                      className="group hover:bg-muted/50 transition-colors"
                    >
                      <TableCell>
                        <Badge variant="outline" className="font-mono gap-1">
                          <Hash className="h-3 w-3" />
                          {item.numero || '-'}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate font-medium">
                        {item.beneficiaire || '-'}
                      </TableCell>
                      <TableCell className="text-sm font-mono">
                        {item.intervention_numero || '-'}
                      </TableCell>
                      <TableCell className="font-semibold">
                        {formatMontant(item.montant)}
                      </TableCell>
                      <TableCell>
                        {item.decaisse ? (
                          <Badge className="bg-success/20 text-success gap-1">
                            <CheckCircle2 className="h-3 w-3" />
                            Décaissée
                          </Badge>
                        ) : item.refusee ? (
                          <Badge className="bg-destructive/20 text-destructive gap-1">
                            <Ban className="h-3 w-3" />
                            Refusée
                          </Badge>
                        ) : (
                          <Badge className="bg-warning/20 text-warning gap-1">
                            <Clock className="h-3 w-3" />
                            À décaisser
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {item.decaisse ? (
                          <span className="text-sm text-success flex items-center justify-end gap-1">
                            <Receipt className="h-4 w-4" />
                            #{item.mouvement_id}
                          </span>
                        ) : item.refusee ? (
                          <RecupererBonButton source="GARAGE_PRIME" id={String(item.id)} />
                        ) : (
                          <div className="flex items-center justify-end gap-1">
                            <Button size="sm" className="gap-1" onClick={() => onDecaisser(item)}>
                              <Coins className="h-4 w-4" />
                              Décaisser
                            </Button>
                            <Button size="sm" variant="outline" className="gap-1 text-destructive hover:text-destructive" onClick={() => onRefuser(item)}>
                              <XCircle className="h-4 w-4" />
                              Refuser
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </motion.tr>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <TablePagination
          currentPage={page}
          totalPages={totalPages}
          pageSize={pageSize}
          totalItems={totalCount}
          onPageChange={setPage}
          onPageSizeChange={(s) => { setPageSize(s); setPage(1); }}
        />
      )}
    </div>
  );
}

