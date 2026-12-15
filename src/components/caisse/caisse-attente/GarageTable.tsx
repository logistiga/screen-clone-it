import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShoppingCart, Wrench, Coins } from "lucide-react";
import { PrimeEnAttente } from "./types";
import { GarageSubTable } from "./GarageSubTable";
import { GaragePrimesSubTable } from "./GaragePrimesSubTable";

interface GarageTableProps {
  onDecaisser: (prime: PrimeEnAttente) => void;
  onRefuser: (prime: PrimeEnAttente) => void;
}

export function GarageTable({ onDecaisser, onRefuser }: GarageTableProps) {
  return (
    <Tabs defaultValue="piston" className="w-full">
      <TabsList className="grid w-full grid-cols-3 max-w-lg">
        <TabsTrigger value="piston" className="gap-2">
          <ShoppingCart className="h-4 w-4" />
          Piston Gabon
        </TabsTrigger>
        <TabsTrigger value="autres" className="gap-2">
          <Wrench className="h-4 w-4" />
          Autres Fournisseurs
        </TabsTrigger>
        <TabsTrigger value="primes" className="gap-2">
          <Coins className="h-4 w-4" />
          Primes
        </TabsTrigger>
      </TabsList>

      <TabsContent value="piston" className="mt-4">
        <div><GarageSubTable fournisseurFilter="piston" onDecaisser={onDecaisser} onRefuser={onRefuser} /></div>
      </TabsContent>

      <TabsContent value="autres" className="mt-4">
        <div><GarageSubTable fournisseurFilter="autres" onDecaisser={onDecaisser} onRefuser={onRefuser} /></div>
      </TabsContent>

      <TabsContent value="primes" className="mt-4">
        <div><GaragePrimesSubTable onDecaisser={onDecaisser} onRefuser={onRefuser} /></div>
      </TabsContent>
    </Tabs>
  );
}
