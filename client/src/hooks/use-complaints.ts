import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type ComplaintInput, type ComplaintUpdateInput } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useComplaints(status?: 'pending' | 'reviewed' | 'finalized') {
  return useQuery({
    queryKey: [api.complaints.list.path, status],
    queryFn: async () => {
      const url = status 
        ? `${api.complaints.list.path}?status=${status}` 
        : api.complaints.list.path;
      
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch complaints");
      return api.complaints.list.responses[200].parse(await res.json());
    },
    refetchInterval: 5000, // Poll every 5s for dashboard updates
  });
}

export function useComplaint(id: number) {
  return useQuery({
    queryKey: [api.complaints.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.complaints.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch complaint details");
      return api.complaints.get.responses[200].parse(await res.json());
    },
  });
}

export function useCreateComplaint() {
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (data: ComplaintInput) => {
      const res = await fetch(api.complaints.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.complaints.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to submit complaint");
      }
      return api.complaints.create.responses[201].parse(await res.json());
    },
    onError: (error) => {
      toast({
        title: "Submission Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useUpdateComplaint() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & ComplaintUpdateInput) => {
      const url = buildUrl(api.complaints.update.path, { id });
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to update complaint");
      return api.complaints.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.complaints.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.complaints.get.path] });
      toast({
        title: "Success",
        description: "Patient record updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
