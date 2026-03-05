import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Shield, Clock, TrendingUp } from "lucide-react";

export default function Home() {
  const features = [
    {
      title: "Schnell & Digital",
      description: "Kein Papierkram. Beantworten Sie ein paar einfache Fragen online in nur 3 Minuten.",
      icon: Clock,
    },
    {
      title: "Maximale Erstattung",
      description: "Unsere Experten prüfen jeden Winkel, damit Sie das Maximum aus Ihrer Rückerstattung herausholen.",
      icon: TrendingUp,
    },
    {
      title: "100% Sicher",
      description: "Ihre Daten werden nach höchsten Bankenstandards verschlüsselt und sicher übertragen.",
      icon: Shield,
    },
  ];

  return (
    <AppLayout>
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background z-0" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-block py-1 px-3 rounded-full bg-primary/10 text-primary font-medium text-sm mb-6 border border-primary/20">
                Neu: Prüfen Sie Ihre Ansprüche für 2023!
              </span>
              <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
                Holen Sie sich Ihr <span className="text-gradient">Geld zurück</span>.
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed">
                Millionen Euro werden jedes Jahr dem Staat geschenkt. Prüfen Sie in nur 3 Minuten kostenlos, 
                wie viel Geld Ihnen zusteht. Wir kümmern uns um den Rest.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/check">
                  <Button size="lg" className="w-full sm:w-auto text-lg px-8 h-14 rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-1 transition-all">
                    Jetzt kostenlos prüfen <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium">
                  <CheckCircle2 className="w-5 h-5 text-accent" />
                  Risikofrei & Unverbindlich
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Warum MoneyCheck24?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Wir machen den komplexen Prozess einfach, verständlich und erfolgsorientiert.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-8 rounded-2xl bg-background border border-border hover:border-primary/30 hover:shadow-xl transition-all duration-300 group"
              >
                <div className="w-14 h-14 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      
      {/* How it Works Section */}
      <section id="how-it-works" className="py-24 bg-slate-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Wie funktioniert es?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              In nur vier einfachen Schritten zu Ihrer Steuererstattung. Wir begleiten Sie durch den gesamten Prozess.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            {/* Connection Line (Desktop) */}
            <div className="hidden md:block absolute top-1/4 left-0 w-full h-0.5 bg-primary/10 -z-0" />
            
            {[
              {
                step: "01",
                title: "Online-Check",
                description: "Beantworten Sie einfache Fragen zu Ihrer Lebenssituation. Unser System erkennt sofort potenzielle Ansprüche.",
                icon: Clock
              },
              {
                step: "02",
                title: "Registrierung",
                description: "Erstellen Sie ein Konto, um Ihre Ergebnisse zu speichern und den Prozess zu starten.",
                icon: Shield
              },
              {
                step: "03",
                title: "Unterlagen",
                description: "Laden Sie notwendige Dokumente (wie Lohnzettel) einfach im Portal hoch. Wir prüfen alles auf Vollständigkeit.",
                icon: CheckCircle2
              },
              {
                step: "04",
                title: "Einreichung",
                description: "Wir bereiten den Antrag professionell vor und unterstützen Sie bei der Übermittlung an das Finanzamt.",
                icon: TrendingUp
              }
            ].map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative z-10 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-white border-2 border-primary/20 text-primary flex items-center justify-center mx-auto mb-6 shadow-sm font-bold text-xl group-hover:border-primary transition-colors">
                  {item.step}
                </div>
                <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>

          <div className="mt-16 p-8 bg-primary/5 rounded-2xl border border-primary/10 max-w-4xl mx-auto">
            <h4 className="font-bold text-lg mb-4 text-center">Wichtiger Hinweis zu unserer Dienstleistung</h4>
            <p className="text-muted-foreground text-sm text-center leading-relaxed">
              Wir leisten Ausfüllhilfe und unterstützen beim Einreichen Ihrer Anträge. Bitte beachten Sie: Wir bieten keine Steuerberatung an. In komplexen Fällen arbeiten wir eng mit befugten Steuerberatern zusammen, um das beste Ergebnis für Sie zu erzielen.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary text-primary-foreground relative overflow-hidden">
        {/* Abstract background decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-10">
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white blur-3xl"></div>
          <div className="absolute bottom-0 left-10 w-64 h-64 rounded-full bg-accent blur-3xl"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-white">Lassen Sie kein Geld liegen</h2>
          <p className="text-primary-foreground/80 text-lg md:text-xl max-w-2xl mx-auto mb-10">
            Starten Sie jetzt unseren interaktiven Check und finden Sie heraus, wie hoch Ihre voraussichtliche Erstattung ist.
          </p>
          <Link href="/check">
            <Button size="lg" variant="secondary" className="text-primary font-bold text-lg px-10 h-14 rounded-xl hover:scale-105 transition-transform shadow-2xl">
              Check starten
            </Button>
          </Link>
        </div>
      </section>
    </AppLayout>
  );
}
