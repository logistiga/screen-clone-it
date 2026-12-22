import { useQuery } from "@tanstack/react-query";
import { fetchClientOptions } from "@/services/api/client-options";

export function useAllClients(search?: string, enabled = true) {
  return useQuery({
    queryKey: ["clients", "all", search || ""],
    queryFn: () => fetchClientOptions(search),
    enabled,
    staleTime: 2 * 60 * 1000,
  });
}