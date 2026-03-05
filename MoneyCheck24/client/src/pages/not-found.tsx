import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { FileQuestion } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <AppLayout>
      <div className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center text-center px-4">
        <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
          <FileQuestion className="w-12 h-12 text-muted-foreground" />
        </div>
        <h1 className="text-4xl font-bold mb-4">Seite nicht gefunden</h1>
        <p className="text-muted-foreground text-lg mb-8 max-w-md">
          Die gesuchte Seite existiert leider nicht oder wurde verschoben.
        </p>
        <Link href="/">
          <Button size="lg" className="h-12 px-8">Zurück zur Startseite</Button>
        </Link>
      </div>
    </AppLayout>
  );
}
