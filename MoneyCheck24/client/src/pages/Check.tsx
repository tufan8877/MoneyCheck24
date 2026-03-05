import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, CheckCircle } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useLocation } from "wouter";

const STEPS = [
  {
    id: "employment",
    question: "Wie sind Sie aktuell beschäftigt?",
    options: ["Angestellt", "Selbstständig", "Student / Auszubildend", "Arbeitssuchend", "Rentner"]
  },
  {
    id: "commute",
    question: "Wie lang ist Ihr einfacher Arbeitsweg?",
    options: ["Homeoffice (0 km)", "Unter 10 km", "10 - 20 km", "Über 20 km"]
  },
  {
    id: "kids",
    question: "Haben Sie Kinder?",
    options: ["Nein", "1 Kind", "2 Kinder", "3 oder mehr Kinder"]
  },
  {
    id: "year",
    question: "Für welches Jahr möchten Sie eine Rückerstattung prüfen?",
    options: ["2023", "2022", "2021", "Mehrere Jahre"]
  }
];

export default function Check() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [email, setEmail] = useState("");

  const submitMutation = useMutation({
    mutationFn: async (data: { email: string, answers: any }) => {
      const res = await fetch(api.check.submit.path, {
        method: api.check.submit.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error("Fehler beim Absenden");
      return res.json();
    },
    onSuccess: (data) => {
      // Pass the submission ID to the register page so it can be linked
      setLocation(`/register?submissionId=${data.id}`);
    }
  });

  const handleSelect = (option: string) => {
    setAnswers({ ...answers, [STEPS[currentStep].id]: option });
    if (currentStep < STEPS.length - 1) {
      setTimeout(() => setCurrentStep(prev => prev + 1), 300);
    } else {
      setTimeout(() => setCurrentStep(STEPS.length), 300);
    }
  };

  const isFinalStep = currentStep === STEPS.length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    submitMutation.mutate({ email, answers });
  };

  const progress = isFinalStep ? 100 : ((currentStep) / STEPS.length) * 100;

  return (
    <AppLayout>
      <div className="min-h-[calc(100vh-80px)] bg-muted/30 py-12 flex flex-col items-center">
        <div className="container max-w-2xl px-4">
          
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between text-sm font-medium text-muted-foreground mb-2">
              <span>Fortschritt</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="h-2 w-full bg-border rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-primary"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>
          </div>

          <Card className="border-none shadow-2xl bg-background/80 backdrop-blur-sm overflow-hidden">
            <CardContent className="p-8 md:p-12 relative min-h-[400px]">
              
              {currentStep > 0 && !isFinalStep && (
                <button 
                  onClick={() => setCurrentStep(prev => prev - 1)}
                  className="absolute top-6 left-6 md:top-8 md:left-8 text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 text-sm font-medium"
                >
                  <ArrowLeft className="w-4 h-4" /> Zurück
                </button>
              )}

              <AnimatePresence mode="wait">
                {!isFinalStep ? (
                  <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="flex flex-col h-full justify-center pt-8"
                  >
                    <h2 className="text-2xl md:text-3xl font-display font-bold text-center mb-8">
                      {STEPS[currentStep].question}
                    </h2>
                    <div className="grid gap-3">
                      {STEPS[currentStep].options.map((opt) => (
                        <Button
                          key={opt}
                          variant={answers[STEPS[currentStep].id] === opt ? "default" : "outline"}
                          className={`h-14 text-lg justify-start px-6 ${
                            answers[STEPS[currentStep].id] === opt 
                              ? "border-primary shadow-md shadow-primary/20" 
                              : "hover:border-primary/50"
                          }`}
                          onClick={() => handleSelect(opt)}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              answers[STEPS[currentStep].id] === opt ? "border-white" : "border-muted-foreground"
                            }`}>
                              {answers[STEPS[currentStep].id] === opt && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                            </div>
                            {opt}
                          </div>
                        </Button>
                      ))}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="final"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center text-center justify-center h-full pt-8"
                  >
                    <div className="w-20 h-20 bg-accent/20 text-accent rounded-full flex items-center justify-center mb-6">
                      <CheckCircle className="w-10 h-10" />
                    </div>
                    <h2 className="text-3xl font-bold mb-4">Fast geschafft!</h2>
                    <p className="text-muted-foreground mb-8 text-lg">
                      Wir haben Ihre Antworten analysiert. Geben Sie Ihre E-Mail Adresse ein, um Ihr Ergebnis sofort zu sehen.
                    </p>
                    <form onSubmit={handleSubmit} className="w-full max-w-sm flex flex-col gap-4">
                      <Input 
                        type="email" 
                        placeholder="ihre.email@beispiel.de" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="h-14 text-lg px-6 rounded-xl border-2 focus-visible:ring-primary focus-visible:border-primary"
                      />
                      <Button 
                        type="submit" 
                        size="lg" 
                        className="h-14 text-lg rounded-xl shadow-lg shadow-primary/20"
                        disabled={submitMutation.isPending}
                      >
                        {submitMutation.isPending ? "Wird ausgewertet..." : "Ergebnis anzeigen"} <ArrowRight className="ml-2 w-5 h-5" />
                      </Button>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>

            </CardContent>
          </Card>

        </div>
      </div>
    </AppLayout>
  );
}
