import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Menu, X, User as UserIcon, LogOut, LayoutDashboard } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import logoImg from "@assets/MoneyCheck24_Logo_1772735763122.png";

export function Navbar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isAdmin = user?.role === 'admin';

  const navLinks = [
    { name: "Startseite", href: "/" },
    { name: "Wie es funktioniert", href: "/#how-it-works" },
    { name: "Preise", href: "/pricing" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-lg">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <img src={logoImg} alt="MoneyCheck24 Logo" className="h-10 w-auto group-hover:scale-105 transition-transform" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.href} 
              href={link.href}
              className={`text-sm font-medium transition-colors hover:text-primary ${
                location === link.href ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <Link 
                href={isAdmin ? "/admin/leads" : "/app/dashboard"} 
                className="text-sm font-medium text-primary hover:underline flex items-center gap-2"
              >
                <LayoutDashboard className="w-4 h-4" />
                {isAdmin ? "Admin Panel" : "Mein Bereich"}
              </Link>
              <Button variant="ghost" size="icon" onClick={() => logout()}>
                <LogOut className="w-5 h-5 text-muted-foreground" />
              </Button>
            </div>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                Anmelden
              </Link>
              <Link href="/check">
                <Button className="rounded-full shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all hover:-translate-y-0.5">
                  Kostenlos prüfen
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button 
          className="md:hidden p-2 text-foreground"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t bg-background overflow-hidden"
          >
            <div className="flex flex-col p-4 gap-4">
              {navLinks.map((link) => (
                <Link 
                  key={link.href} 
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 text-lg font-medium text-foreground hover:bg-muted rounded-lg"
                >
                  {link.name}
                </Link>
              ))}
              <div className="h-px bg-border my-2" />
              {user ? (
                <>
                  <Link 
                    href={isAdmin ? "/admin/leads" : "/app/dashboard"}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-2 text-lg font-medium text-primary hover:bg-primary/5 rounded-lg flex items-center gap-2"
                  >
                    <LayoutDashboard className="w-5 h-5" />
                    {isAdmin ? "Admin Panel" : "Mein Bereich"}
                  </Link>
                  <Button variant="outline" className="w-full justify-start mt-2" onClick={() => { logout(); setIsMobileMenuOpen(false); }}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Abmelden
                  </Button>
                </>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link href="/login" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button variant="outline" className="w-full">Anmelden</Button>
                  </Link>
                  <Link href="/check" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button className="w-full">Kostenlos prüfen</Button>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
