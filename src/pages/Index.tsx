import { VulnerabilityCard } from "@/components/VulnerabilityCard";
import { 
  Shield, 
  Code2, 
  Database, 
  Lock, 
  Key, 
  Upload, 
  ExternalLink, 
  Eye, 
  Zap,
  Globe
} from "lucide-react";

const Index = () => {
  const vulnerabilities = [
    {
      title: "Reflected XSS",
      description: "Aprenda como ataques XSS refletidos funcionam através de parâmetros URL e como se proteger contra eles.",
      icon: Code2,
      route: "/xss/reflected",
      difficulty: "Fácil" as const
    },
    {
      title: "Stored XSS",
      description: "Explore vulnerabilidades XSS armazenadas que persistem no banco de dados e afetam múltiplos usuários.",
      icon: Database,
      route: "/xss/stored",
      difficulty: "Médio" as const
    },
    {
      title: "SQL Injection (Login Bypass)",
      description: "Pratique técnicas de SQL injection para burlar sistemas de autenticação e entender prevenções.",
      icon: Shield,
      route: "/sqli/login",
      difficulty: "Médio" as const
    },
    {
      title: "Broken Access Control",
      description: "Identifique e explore falhas de controle de acesso que permitem usuários acessarem recursos não autorizados.",
      icon: Lock,
      route: "/bac",
      difficulty: "Médio" as const
    },
    {
      title: "Broken Authentication",
      description: "Teste sistemas com autenticação fraca e aprenda sobre políticas de senhas seguras.",
      icon: Key,
      route: "/auth/weak-password",
      difficulty: "Fácil" as const
    },
    {
      title: "Insecure File Upload",
      description: "Descubra riscos de uploads inseguros e como validar adequadamente arquivos enviados pelos usuários.",
      icon: Upload,
      route: "/upload/insecure",
      difficulty: "Difícil" as const
    },
    {
      title: "Unvalidated Redirect",
      description: "Aprenda sobre redirecionamentos não validados e como podem ser explorados para phishing.",
      icon: ExternalLink,
      route: "/redirect/unvalidated",
      difficulty: "Fácil" as const
    },
    {
      title: "Sensitive Data Exposure",
      description: "Identifique vazamentos de dados sensíveis e entenda práticas de proteção de informações.",
      icon: Eye,
      route: "/data/exposure",
      difficulty: "Médio" as const
    },
    {
      title: "CSRF Attack Simulation",
      description: "Simule ataques CSRF e aprenda a implementar tokens de proteção adequados.",
      icon: Zap,
      route: "/csrf",
      difficulty: "Difícil" as const
    },
    {
      title: "Public API Exposure",
      description: "Explore APIs expostas publicamente e entenda os riscos de endpoints desprotegidos.",
      icon: Globe,
      route: "/api/public",
      difficulty: "Médio" as const
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="bg-gradient-hero text-white py-16 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
            Laboratório de Segurança Web
          </h1>
          <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-5 duration-700 delay-100">
            Aprenda na Prática
          </p>
          <p className="text-md md:text-lg text-white/80 mt-4 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-6 duration-700 delay-200">
            Selecione uma vulnerabilidade para explorar e desenvolva suas habilidades de segurança em um ambiente controlado
          </p>
        </div>
      </section>

      {/* Vulnerabilities Grid */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Catálogo de Vulnerabilidades
          </h2>
          <p className="text-muted-foreground">
            Explore {vulnerabilities.length} diferentes cenários de segurança
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vulnerabilities.map((vuln, index) => (
            <div 
              key={vuln.route}
              className="animate-in fade-in slide-in-from-bottom-8 duration-500"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <VulnerabilityCard {...vuln} />
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted/30 mt-16 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-muted-foreground">
          <p className="text-sm">
            ⚠️ Ambiente educacional - Todas as vulnerabilidades são simuladas para fins de aprendizado
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
