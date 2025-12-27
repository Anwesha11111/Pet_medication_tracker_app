import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type CreateMedicationRequest, type UpdateMedicationRequest } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useMedications(petId: number) {
  return useQuery({
    queryKey: [api.medications.listByPet.path, petId],
    queryFn: async () => {
      const url = buildUrl(api.medications.listByPet.path, { petId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch medications");
      return api.medications.listByPet.responses[200].parse(await res.json());
    },
    enabled: !!petId,
  });
}

export function useCreateMedication() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ petId, ...data }: { petId: number } & Omit<CreateMedicationRequest, 'petId'>) => {
      const url = buildUrl(api.medications.create.path, { petId });
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to add medication");
      return api.medications.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.medications.listByPet.path, variables.petId] });
      toast({ title: "Success", description: "Medication added!" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

export function useUpdateMedication() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, petId, ...data }: { id: number, petId: number } & Omit<UpdateMedicationRequest, 'petId'>) => {
      const url = buildUrl(api.medications.update.path, { id });
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to update medication");
      return api.medications.update.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.medications.listByPet.path, variables.petId] });
      toast({ title: "Success", description: "Medication updated!" });
    },
  });
}

export function useDeleteMedication() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, petId }: { id: number, petId: number }) => {
      const url = buildUrl(api.medications.delete.path, { id });
      const res = await fetch(url, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete medication");
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.medications.listByPet.path, variables.petId] });
      toast({ title: "Success", description: "Medication removed" });
    },
  });
}
