import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { useCreateCaseFromCheck } from "@/hooks/use-cases";
import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";

export default function Register() {
  const { register, isRegistering } = useAuth();
  const createCase = useCreateCaseFromCheck();
  const [location, setLocation] = useLocation();
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // Extract submissionId from URL if present
  const searchParams = new URLSearchParams(window.location.search);
  const submissionId = searchParams.get('submissionId');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register({ name, email, password });
      
      // If we have a submission ID from the wizard, link it to create a real case
      if (submissionId) {
        await createCase.mutateAsync(Number(submissionId));
      }
      
      setLocation('/app/dashboard');
    } catch (error) {
      // Handled by hook
    }
  };

  return (
    <AppLayout>
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-muted/20 px-4 py-12">
        <Card className="w-full max-w-md shadow-2xl border-none">
          <CardHeader className="space-y-2 text-center pb-8 pt-10">
            {submissionId ? (
              <>
                <CardTitle className="text-3xl font-bold text-accent">Auswertung fertig!</CardTitle>
                <p className="text-muted-foreground">Erstellen Sie ein Passwort, um Ihr Ergebnis zu speichern und den Prozess zu starten.</p>
              </>
            ) : (
              <>
                <CardTitle className="text-3xl font-bold">Konto erstellen</CardTitle>
                <p className="text-muted-foreground">Registrieren Sie sich, um Ihre Steuern zurückzuholen.</p>
              </>
            )}
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name">Vollständiger Name</Label>
                <Input 
                  id="name" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Max Mustermann" 
                  required 
                  className="h-12"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">E-Mail</Label>
                <Input 
                  id="email" 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@beispiel.de" 
                  required 
                  className="h-12"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Passwort festlegen</Label>
                <Input 
                  id="password" 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                  className="h-12"
                />
              </div>
              <Button 
                type="submit" 
                className="w-full h-12 text-lg font-medium mt-4 shadow-lg shadow-primary/20" 
                disabled={isRegistering || createCase.isPending}
              >
                {isRegistering || createCase.isPending ? "Konto wird erstellt..." : "Kostenlos registrieren"}
              </Button>
            </form>
            <div className="mt-8 text-center text-sm text-muted-foreground">
              Bereits registriert?{" "}
              <Link href="/login" className="text-primary font-medium hover:underline">
                Hier anmelden
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
