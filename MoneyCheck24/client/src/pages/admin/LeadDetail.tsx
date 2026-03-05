import { AppLayout } from "@/components/layout/AppLayout";
import { useAdminLeadDetail, useUpdateCaseStatus } from "@/hooks/use-admin";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, ArrowLeft, Save, CheckCircle2, MessageSquare } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export default function AdminLeadDetail() {
  const { id } = useParams<{ id: string }>();
  const leadId = Number(id);
  const { data: lead, isLoading } = useAdminLeadDetail(leadId);
  const updateStatus = useUpdateCaseStatus();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [notes, setNotes] = useState("");
  const [newTaskTitle, setNewTaskTitle] = useState("");

  useEffect(() => {
    if (lead?.notes) setNotes(lead.notes);
  }, [lead]);

  const updateNotesMutation = useMutation({
    mutationFn: async (text: string) => {
      const res = await fetch(buildUrl(api.admin.updateCaseNotes.path, { id: leadId }), {
        method: api.admin.updateCaseNotes.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: text }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update notes");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.admin.leadDetail.path, leadId] });
      toast({ title: "Notizen gespeichert" });
    }
  });

  const createTaskMutation = useMutation({
    mutationFn: async (title: string) => {
      const res = await fetch(buildUrl(api.admin.createTask.path, { id: leadId }), {
        method: api.admin.createTask.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create task");
      return res.json();
    },
    onSuccess: () => {
      setNewTaskTitle("");
      queryClient.invalidateQueries({ queryKey: [api.admin.leadDetail.path, leadId] });
      toast({ title: "Aufgabe hinzugefügt" });
    }
  });

  if (isLoading) return <AppLayout requireAuth requireAdmin><div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div></AppLayout>;
  if (!lead) return <AppLayout requireAuth requireAdmin><div className="p-10 text-center">Fall nicht gefunden.</div></AppLayout>;

  return (
    <AppLayout requireAuth requireAdmin>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/admin/leads" className="text-muted-foreground hover:text-primary flex items-center gap-2 text-sm font-medium w-fit">
            <ArrowLeft className="w-4 h-4" /> Zurück zur Übersicht
          </Link>
        </div>

        <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Fall #{lead.id}</h1>
            <p className="text-lg text-muted-foreground">{lead.user?.name} ({lead.user?.email})</p>
          </div>
          <div className="w-64">
            <label className="text-xs font-semibold text-muted-foreground uppercase mb-1.5 block">Status ändern</label>
            <Select 
              value={lead.status} 
              onValueChange={(val) => updateStatus.mutate({ id: leadId, status: val })}
            >
              <SelectTrigger className="bg-white">
                <SelectValue placeholder="Status wählen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="new">Neu eingegangen</SelectItem>
                <SelectItem value="in_review">In Bearbeitung</SelectItem>
                <SelectItem value="waiting_docs">Dokumente fehlen</SelectItem>
                <SelectItem value="submitted">Beim Finanzamt eingereicht</SelectItem>
                <SelectItem value="paid_out">Ausgezahlt</SelectItem>
                <SelectItem value="closed">Abgeschlossen</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Details & Notes */}
          <div className="lg:col-span-2 space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Falldetails</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-muted-foreground block">Erstellt am</span>
                    <span className="font-medium">{new Date(lead.createdAt).toLocaleString('de-DE')}</span>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground block">Voraussichtliche Erstattung</span>
                    <span className="font-medium text-accent">{lead.expectedAmountRange || "Noch nicht berechnet"}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle>Interne Notizen</CardTitle>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => updateNotesMutation.mutate(notes)}
                  disabled={updateNotesMutation.isPending || notes === lead.notes}
                >
                  {updateNotesMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Speichern
                </Button>
              </CardHeader>
              <CardContent>
                <Textarea 
                  value={notes} 
                  onChange={(e) => setNotes(e.target.value)} 
                  placeholder="Notizen zum Fall eingeben... (für Kunden nicht sichtbar)"
                  className="min-h-[150px] resize-y"
                />
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Tasks */}
          <div className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Kunden-Aufgaben</CardTitle>
                <p className="text-sm text-muted-foreground">Was der Kunde als nächstes tun muss.</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Normally we'd render tasks here, simulating based on API payload */}
                  {lead.tasks?.length > 0 ? (
                    lead.tasks.map((task: any) => (
                      <div key={task.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 border">
                        <CheckCircle2 className={`w-5 h-5 mt-0.5 ${task.done ? 'text-primary' : 'text-muted-foreground'}`} />
                        <span className={`text-sm ${task.done ? 'line-through text-muted-foreground' : 'font-medium'}`}>{task.title}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground italic">Keine Aufgaben hinterlegt.</p>
                  )}
                  
                  <div className="pt-4 border-t mt-4">
                    <label className="text-xs font-semibold mb-2 block">Neue Aufgabe hinzufügen</label>
                    <div className="flex gap-2">
                      <Input 
                        placeholder="Z.B. Lohnsteuerbescheid hochladen" 
                        value={newTaskTitle}
                        onChange={e => setNewTaskTitle(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && newTaskTitle && createTaskMutation.mutate(newTaskTitle)}
                      />
                      <Button 
                        onClick={() => createTaskMutation.mutate(newTaskTitle)} 
                        disabled={!newTaskTitle || createTaskMutation.isPending}
                      >
                        Add
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-6 text-center">
                <MessageSquare className="w-10 h-10 text-primary mx-auto mb-4" />
                <h3 className="font-bold mb-2">Kommunikation</h3>
                <p className="text-sm text-muted-foreground mb-4">Nachrichten an den Kunden senden und Dokumente anfordern.</p>
                <Button className="w-full" variant="outline">Chat öffnen (Demnächst)</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
