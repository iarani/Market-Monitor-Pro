import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { type InsertMention } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface MentionFilters {
  competitorId?: string;
  isOwnBrand?: string; // "true" or "false"
}

export function useMentions(filters?: MentionFilters) {
  const queryKey = filters 
    ? [api.mentions.list.path, filters] 
    : [api.mentions.list.path];

  return useQuery({
    queryKey,
    queryFn: async () => {
      const url = new URL(api.mentions.list.path, window.location.origin);
      if (filters) {
        if (filters.competitorId) url.searchParams.append("competitorId", filters.competitorId);
        if (filters.isOwnBrand) url.searchParams.append("isOwnBrand", filters.isOwnBrand);
      }
      
      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch mentions");
      return api.mentions.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateMention() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertMention) => {
      const res = await fetch(api.mentions.create.path, {
        method: api.mentions.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to create mention");
      return api.mentions.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.mentions.list.path] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Success",
        description: "Mention tracked successfully",
      });
    },
  });
}
