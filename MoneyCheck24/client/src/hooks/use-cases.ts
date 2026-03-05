import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

type Case = z.infer<typeof api.cases.me.responses[200]>[0];
type Task = z.infer<typeof api.cases.getTasks.responses[200]>[0];
type Document = z.infer<typeof api.cases.getDocuments.responses[200]>[0];
type Message = z.infer<typeof api.messages.list.responses[200]>[0];

export function useMyCases() {
  return useQuery<Case[]>({
    queryKey: [api.cases.me.path],
    queryFn: async () => {
      const res = await fetch(api.cases.me.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch cases");
      return res.json();
    },
  });
}

export function useCaseDetails(caseId?: number) {
  const tasksQuery = useQuery<Task[]>({
    queryKey: ['tasks', caseId],
    queryFn: async () => {
      if (!caseId) return [];
      const res = await fetch(buildUrl(api.cases.getTasks.path, { id: caseId }), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch tasks");
      return res.json();
    },
    enabled: !!caseId,
  });

  const docsQuery = useQuery<Document[]>({
    queryKey: ['documents', caseId],
    queryFn: async () => {
      if (!caseId) return [];
      const res = await fetch(buildUrl(api.cases.getDocuments.path, { id: caseId }), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch documents");
      return res.json();
    },
    enabled: !!caseId,
  });

  const messagesQuery = useQuery<Message[]>({
    queryKey: ['messages', caseId],
    queryFn: async () => {
      if (!caseId) return [];
      const res = await fetch(buildUrl(api.messages.list.path, { caseId }), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch messages");
      return res.json();
    },
    enabled: !!caseId,
  });

  return {
    tasks: tasksQuery.data || [],
    documents: docsQuery.data || [],
    messages: messagesQuery.data || [],
    isLoading: tasksQuery.isLoading || docsQuery.isLoading || messagesQuery.isLoading,
  };
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ caseId, text }: { caseId: number; text: string }) => {
      const res = await fetch(buildUrl(api.messages.send.path, { caseId }), {
        method: api.messages.send.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to send message");
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['messages', variables.caseId] });
    },
    onError: () => {
      toast({ title: "Fehler", description: "Nachricht konnte nicht gesendet werden.", variant: "destructive" });
    }
  });
}

export function useCreateCaseFromCheck() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (submissionId: number) => {
      const res = await fetch(api.cases.createFromCheck.path, {
        method: api.cases.createFromCheck.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create case");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.cases.me.path] });
    }
  });
}
