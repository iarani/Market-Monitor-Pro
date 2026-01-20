import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertCompetitor, type Competitor } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useCompetitors() {
  return useQuery({
    queryKey: [api.competitors.list.path],
    queryFn: async () => {
      const res = await fetch(api.competitors.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch competitors");
      return api.competitors.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateCompetitor() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertCompetitor) => {
      const res = await fetch(api.competitors.create.path, {
        method: api.competitors.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = await res.json();
          throw new Error(error.message || "Validation failed");
        }
        throw new Error("Failed to create competitor");
      }
      
      return api.competitors.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.competitors.list.path] });
      // Also invalidate stats as competitor count changes
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] }); 
      toast({
        title: "Success",
        description: "Competitor added successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useDeleteCompetitor() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.competitors.delete.path, { id });
      const res = await fetch(url, { 
        method: api.competitors.delete.method,
        credentials: "include" 
      });
      
      if (!res.ok) throw new Error("Failed to delete competitor");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.competitors.list.path] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Deleted",
        description: "Competitor removed",
      });
    },
  });
}
