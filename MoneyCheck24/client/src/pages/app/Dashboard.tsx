import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useMyCases, useCaseDetails } from "@/hooks/use-cases";
import { FileText, MessageSquare, CheckCircle2, Circle, ArrowRight, Loader2, Info } from "lucide-react";
import { Link } from "wouter";

function CaseCard({ caseItem }: { caseItem: any }) {
  const { tasks, isLoading } = useCaseDetails(caseItem.id);

  const getStatusText = (status: string) => {
    const map: Record<string, string> = {
      new: "Neu eingegangen",
      in_review: "In Bearbeitung",
      waiting_docs: "Dokumente fehlen",
      submitted: "Beim Finanzamt eingereicht",
      paid_out: "Ausgezahlt",
      closed: "Abgeschlossen"
    };
    return map[status] || status;
  };

  const completedTasks = tasks.filter(t => t.done).length;
  const totalTasks = tasks.length;
  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return (
    <Card className="mb-6 shadow-md border-border/50 hover:shadow-lg transition-all">
      <CardHeader className="bg-muted/30 border-b pb-6">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-2xl mb-2">Ihre Rückerstattung {new Date(caseItem.createdAt).getFullYear()}</CardTitle>
            <CardDescription className="flex items-center gap-2 font-medium">
              Status: <span className="text-primary px-2 py-0.5 bg-primary/10 rounded-md">{getStatusText(caseItem.status)}</span>
            </CardDescription>
          </div>
          {caseItem.expectedAmountRange && (
            <div className="text-right">
              <span className="text-sm text-muted-foreground block mb-1">Voraussichtliche Erstattung</span>
              <span className="text-3xl font-display font-bold text-accent">{caseItem.expectedAmountRange}</span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h4 className="font-bold mb-4 flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-primary" /> Ihre nächsten Schritte</h4>
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : tasks.length === 0 ? (
              <p className="text-muted-foreground flex items-start gap-2 bg-muted/50 p-3 rounded-lg text-sm">
                <Info className="w-4 h-4 mt-0.5 flex-shrink-0" /> Aktuell prüfen wir Ihre Angaben. Sobald es nächste Schritte gibt, werden wir diese hier anzeigen.
              </p>
            ) : (
              <div className="space-y-3">
                {tasks.map(task => (
                  <div key={task.id} className={`flex items-start gap-3 p-3 rounded-lg border ${task.done ? 'bg-muted/30 border-transparent text-muted-foreground' : 'bg-background border-border shadow-sm'}`}>
                    {task.done ? <CheckCircle2 className="w-5 h-5 text-primary mt-0.5" /> : <Circle className="w-5 h-5 text-muted-foreground mt-0.5" />}
                    <span className={task.done ? 'line-through' : 'font-medium'}>{task.title}</span>
                  </div>
                ))}
              </div>
            )}
            
            {totalTasks > 0 && (
              <div className="mt-6">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>Prozess-Fortschritt</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <div className="h-1.5 w-full bg-border rounded-full overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}
          </div>
          
          <div className="flex flex-col gap-4 justify-center">
            <Link href={`/app/documents`}>
              <Button variant="outline" className="w-full h-14 justify-between group">
                <span className="flex items-center gap-3 text-base"><FileText className="w-5 h-5 text-primary" /> Dokumente verwalten</span>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </Button>
            </Link>
            <Link href={`/app/messages`}>
              <Button variant="outline" className="w-full h-14 justify-between group">
                <span className="flex items-center gap-3 text-base"><MessageSquare className="w-5 h-5 text-primary" /> Nachrichten an Experten</span>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { data: cases, isLoading } = useMyCases();

  return (
    <AppLayout requireAuth>
      <div className="container mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-8">Übersicht</h1>
        
        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : cases && cases.length > 0 ? (
          cases.map(c => <CaseCard key={c.id} caseItem={c} />)
        ) : (
          <Card className="text-center py-16">
            <CardContent>
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold mb-2">Noch keine Fälle vorhanden</h3>
              <p className="text-muted-foreground mb-6">Starten Sie jetzt unseren Check, um Ihre Erstattung zu prüfen.</p>
              <Link href="/check">
                <Button>Jetzt kostenlosen Check starten</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
