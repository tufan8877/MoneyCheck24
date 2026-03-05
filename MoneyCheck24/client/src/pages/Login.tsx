import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { useState } from "react";
import { Link, useLocation } from "wouter";

export default function Login() {
  const { login, isLoggingIn } = useAuth();
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = await login({ email, password });
      if (user.role === 'admin') {
        setLocation('/admin/leads');
      } else {
        setLocation('/app/dashboard');
      }
    } catch (error) {
      // Handled by mutation toast
    }
  };

  return (
    <AppLayout>
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-muted/20 px-4 py-12">
        <Card className="w-full max-w-md shadow-2xl border-none">
          <CardHeader className="space-y-2 text-center pb-8 pt-10">
            <CardTitle className="text-3xl font-bold">Willkommen zurück</CardTitle>
            <p className="text-muted-foreground">Melden Sie sich an, um den Status Ihres Falls zu sehen.</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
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
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Passwort</Label>
                  <Link href="#" className="text-sm text-primary hover:underline">Passwort vergessen?</Link>
                </div>
                <Input 
                  id="password" 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                  className="h-12"
                />
              </div>
              <Button type="submit" className="w-full h-12 text-lg font-medium" disabled={isLoggingIn}>
                {isLoggingIn ? "Wird angemeldet..." : "Anmelden"}
              </Button>
            </form>
            <div className="mt-8 text-center text-sm text-muted-foreground">
              Noch kein Konto?{" "}
              <Link href="/register" className="text-primary font-medium hover:underline">
                Jetzt registrieren
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
