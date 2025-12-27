import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type CreateTrackingLogRequest } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

export function useLogs(date?: Date, petId?: number) {
  const dateStr = date ? format(date, 'yyyy-MM-dd') : undefined;
  
  return useQuery({
    queryKey: [api.logs.list.path, dateStr, petId],
    queryFn: async () => {
      // Build query string manually since buildUrl only handles path params
      const params = new URLSearchParams();
      if (dateStr) params.append("date", dateStr);
      if (petId) params.append("petId", petId.toString());
      
      const url = `${api.logs.list.path}?${params.toString()}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch logs");
      return api.logs.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateLog() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateTrackingLogRequest) => {
      const res = await fetch(api.logs.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to log medication");
      return api.logs.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.logs.list.path] });
      toast({ title: "Success", description: "Marked as taken!" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}
