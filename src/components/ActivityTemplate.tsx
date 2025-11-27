import { ReactNode } from "react";
import { ArrowLeft, AlertTriangle, ShieldCheck, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { Separator } from "@/components/ui/separator";

interface Step {
  number: number;
  title: string;
  description: string;
}

interface Prevention {
  title: string;
  description: string;
}

interface ActivityTemplateProps {
  title: string;
  subtitle: string;
  explanation: string;
  demoComponent: ReactNode;
  attackSteps: Step[];
  preventionMeasures: Prevention[];
  difficulty?: "Fácil" | "Médio" | "Difícil";
}

export const ActivityTemplate = ({
  title,
  subtitle,
  explanation,
  demoComponent,
  attackSteps,
  preventionMeasures,
  difficulty = "Médio"
}: ActivityTemplateProps) => {
  const navigate = useNavigate();

  const difficultyColors = {
    "Fácil": "bg-secondary/20 text-secondary-foreground border-secondary/30",
    "Médio": "bg-accent/20 text-accent-foreground border-accent/30",
    "Difícil": "bg-destructive/20 text-destructive-foreground border-destructive/30"
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header Navigation */}
      <div className="bg-card border-b shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate("/")}
            className="hover:bg-primary/10"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar ao catálogo
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* 1. Cabeçalho */}
        <section className="text-center space-y-4 animate-fade-in">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${difficultyColors[difficulty]}`}>
              {difficulty}
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground">
            {title}
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {subtitle}
          </p>
        </section>

        <Separator className="my-8" />

        {/* 2. Explicação Didática */}
        <section className="animate-fade-in" style={{ animationDelay: "100ms" }}>
          <Card className="bg-gradient-card shadow-card">
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <div className="rounded-lg bg-primary/10 p-2">
                  <Info className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-2xl">O que é essa vulnerabilidade?</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-foreground leading-relaxed text-base">
                {explanation}
              </p>
            </CardContent>
          </Card>
        </section>

        {/* 3. Demonstração Interativa */}
        <section className="animate-fade-in" style={{ animationDelay: "200ms" }}>
          <div className="mb-4">
            <h2 className="text-3xl font-bold text-foreground mb-2">
              Demonstração Interativa
            </h2>
            <p className="text-muted-foreground">
              Teste a vulnerabilidade em um ambiente controlado
            </p>
          </div>
          {demoComponent}
        </section>

        {/* 4. Como o Ataque Funciona */}
        <section className="animate-fade-in" style={{ animationDelay: "300ms" }}>
          <Card className="bg-destructive/5 border-destructive/20">
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <div className="rounded-lg bg-destructive/10 p-2">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                </div>
                <CardTitle className="text-2xl">Como o Ataque Funciona</CardTitle>
              </div>
              <CardDescription>
                Entenda os passos que um atacante seguiria para explorar essa vulnerabilidade
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {attackSteps.map((step) => (
                  <div 
                    key={step.number}
                    className="flex gap-4 p-4 rounded-lg bg-card hover:shadow-md transition-all group"
                  >
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-full bg-destructive/20 text-destructive font-bold flex items-center justify-center group-hover:scale-110 transition-transform">
                        {step.number}
                      </div>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground mb-1">
                        {step.title}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* 5. Como Prevenir */}
        <section className="animate-fade-in" style={{ animationDelay: "400ms" }}>
          <Card className="bg-secondary/5 border-secondary/20">
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <div className="rounded-lg bg-secondary/10 p-2">
                  <ShieldCheck className="h-5 w-5 text-secondary" />
                </div>
                <CardTitle className="text-2xl">Como Prevenir</CardTitle>
              </div>
              <CardDescription>
                Práticas recomendadas para proteger sua aplicação contra essa vulnerabilidade
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {preventionMeasures.map((measure, index) => (
                  <div 
                    key={index}
                    className="flex gap-3 p-4 rounded-lg bg-card hover:shadow-md transition-all group border border-secondary/20"
                  >
                    <div className="flex-shrink-0 mt-1">
                      <div className="w-6 h-6 rounded-full bg-secondary/20 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-secondary group-hover:scale-150 transition-transform" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground mb-1">
                        {measure.title}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        {measure.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Footer CTA */}
        <section className="text-center py-8 animate-fade-in" style={{ animationDelay: "500ms" }}>
          <Button 
            size="lg"
            onClick={() => navigate("/")}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            Explorar Outras Vulnerabilidades
          </Button>
        </section>
      </div>
    </div>
  );
};
