import { Link } from "wouter";
import { ShieldCheck } from "lucide-react";

import logoImg from "@assets/MoneyCheck24_Logo_1772735763122.png";

export function Footer() {
  return (
    <footer className="bg-foreground text-background py-16">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="md:col-span-2">
          <Link href="/" className="flex items-center gap-2 mb-6">
            <img src={logoImg} alt="MoneyCheck24 Logo" className="h-10 w-auto brightness-0 invert" />
          </Link>
          <p className="text-muted/70 max-w-sm">
            Wir helfen Ihnen, zu viel gezahlte Steuern und Gebühren schnell und unkompliziert zurückzuholen. 
            Sicher, transparent und 100% digital.
          </p>
        </div>
        
        <div>
          <h4 className="font-display font-bold text-lg mb-4 text-white">Rechtliches</h4>
          <ul className="space-y-3 text-muted/70">
            <li><Link href="/imprint" className="hover:text-primary transition-colors">Impressum</Link></li>
            <li><Link href="/privacy" className="hover:text-primary transition-colors">Datenschutz</Link></li>
            <li><Link href="/terms" className="hover:text-primary transition-colors">AGB</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display font-bold text-lg mb-4 text-white">Service</h4>
          <ul className="space-y-3 text-muted/70">
            <li><Link href="/faq" className="hover:text-primary transition-colors">Häufige Fragen</Link></li>
            <li><Link href="/pricing" className="hover:text-primary transition-colors">Preise</Link></li>
            <li><Link href="/contact" className="hover:text-primary transition-colors">Kontakt</Link></li>
          </ul>
        </div>
      </div>
      <div className="container mx-auto px-4 mt-12 pt-8 border-t border-white/10 text-center text-sm text-muted/50">
        &copy; {new Date().getFullYear()} MoneyCheck24 Service GmbH. Alle Rechte vorbehalten.
      </div>
    </footer>
  );
}
