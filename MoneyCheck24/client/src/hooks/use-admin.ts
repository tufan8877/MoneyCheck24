import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useAdminLeads() {
  return useQuery({
    queryKey: [api.admin.leads.path],
    queryFn: async () => {
      const res = await fetch(api.admin.leads.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch leads");
      return res.json();
    },
  });
}

export function useAdminLeadDetail(id: number) {
  return useQuery({
    queryKey: [api.admin.leadDetail.path, id],
    queryFn: async () => {
      const res = await fetch(buildUrl(api.admin.leadDetail.path, { id }), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch lead details");
      return res.json();
    },
  });
}

export function useUpdateCaseStatus() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const res = await fetch(buildUrl(api.admin.updateCaseStatus.path, { id }), {
        method: api.admin.updateCaseStatus.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update status");
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.admin.leadDetail.path, variables.id] });
      queryClient.invalidateQueries({ queryKey: [api.admin.leads.path] });
      toast({ title: "Status aktualisiert" });
    }
  });
}
