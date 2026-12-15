import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { Undo2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { recupererBon, type CaisseSourceKey } from '@/services/api';
import { useAuth } from '@/hooks/use-auth';

interface Props { source: CaisseSourceKey; id: string; numero?: string | null }
const keys = ['caisse-en-attente', 'caisse-cnv', 'caisse-horslbv', 'caisse-garage',
  'caisse-garage-primes', 'caisse-primes-rep', 'caisse-primes-trans'];

export function RecupererBonButton({ source, id, numero }: Props) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const mutation = useMutation({
    mutationFn: () => recupererBon(source, id),
    onSuccess: async () => {
      toast.success('Bon remis à décaisser, sans paiement.');
      setOpen(false);
      await Promise.all(keys.flatMap(key => [
        queryClient.invalidateQueries({ queryKey: [key] }),
        queryClient.invalidateQueries({ queryKey: [`${key}-stats`] }),
      ]));
    },
    onError: (error: unknown) => {
      const message = isAxiosError<{ message?: string }>(error) ? error.response?.data?.message : undefined;
      toast.error(message || 'Impossible de récupérer ce bon. Réessayez.');
    },
  });
  if (!hasPermission('caisse.creer')) return null;
  return <>
    <Button size="sm" variant="outline" className="gap-1" onClick={() => setOpen(true)}>
      <Undo2 className="h-4 w-4" />Récupérer
    </Button>
    <Dialog open={open} onOpenChange={value => { if (!mutation.isPending) setOpen(value); }}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle>Récupérer le bon refusé</DialogTitle>
          <DialogDescription>Le bon {numero || id} sera remis dans « À décaisser ». Aucun paiement ne sera effectué et les soldes resteront inchangés.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" disabled={mutation.isPending} onClick={() => setOpen(false)}>Annuler</Button>
          <Button disabled={mutation.isPending} onClick={() => mutation.mutate()}>
            {mutation.isPending ? 'Récupération…' : 'Confirmer la récupération'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </>;
}
