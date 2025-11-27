import { useState } from "react";
import { ActivityTemplate } from "@/components/ActivityTemplate";
import { DemoBox } from "@/components/DemoBox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, AlertTriangle, ShieldAlert, CheckCircle2, Link2 } from "lucide-react";

const UnvalidatedRedirect = () => {
  const [redirectUrl, setRedirectUrl] = useState("");
  const [message, setMessage] = useState<{ type: "idle" | "danger" | "warning" | "success"; text: string }>({ 
    type: "idle", 
    text: "" 
  });

  // Lista de domínios maliciosos conhecidos (para demonstração)
  const maliciousDomains = [
    "malicious.com",
    "phishing.com",
    "evil.com",
    "fake-bank.com",
    "scam.com",
    "hacker.com"
  ];

  // Lista de domínios confiáveis (whitelist)
  const trustedDomains = [
    "localhost",
    "webvuln-lab.com",
    "github.com",
    "google.com"
  ];

  const handleVulnerableRedirect = () => {
    if (!redirectUrl.trim()) {
      setMessage({ 
        type: "idle", 
        text: "Por favor, digite uma URL de destino." 
      });
      return;
    }

    try {
      const url = new URL(redirectUrl.startsWith('http') ? redirectUrl : `https://${redirectUrl}`);
      const domain = url.hostname;

      // 🎵 EASTER EGG: Rick Roll para domínios maliciosos!
      const isMalicious = maliciousDomains.some(malDomain => domain.includes(malDomain));

      if (isMalicious) {
        setMessage({
          type: "danger",
          text: `🚨 ATAQUE SIMULADO! Redirecionando para site malicioso...\n\n` +
                `Em um cenário real, você seria redirecionado para: ${url.href}\n\n` +
                `Mas como isso é educacional, vamos te redirecionar para algo... especial! 🎵\n\n` +
                `Preparando redirecionamento em 3 segundos... 🎸`
        });
        
        // Rick Roll após 3 segundos
        setTimeout(() => {
          setMessage({
            type: "danger",
            text: `🎵 Never gonna give you up, never gonna let you down! 🎵\n\n` +
                  `Você foi Rick Rolled! Isso demonstra como redirecionamentos não validados podem ` +
                  `te levar para lugares inesperados. Em um ataque real, seria uma página de phishing!\n\n` +
                  `Redirecionando agora...`
          });
          
          setTimeout(() => {
            window.open('https://www.youtube.com/watch?v=dQw4w9WgXcQ', '_blank');
          }, 2000);
        }, 3000);
        
      } else {
        setMessage({
          type: "warning",
          text: `⚠️ REDIRECIONAMENTO NÃO VALIDADO!\n\n` +
                `A aplicação redirecionaria você para: ${url.href}\n\n` +
                `Sem validação, um atacante pode criar links como:\n` +
                `https://site-confiavel.com/redirect?url=https://site-malicioso.com\n\n` +
                `Vítimas confiam no domínio inicial e clicam no link, sendo redirecionadas para sites maliciosos.\n\n` +
                `💡 Dica: Tente um domínio malicioso (malicious.com, phishing.com, evil.com) para ver uma "surpresa"! 🎵`
        });
      }
    } catch (error) {
      setMessage({
        type: "warning",
        text: `⚠️ URL inválida, mas a aplicação tentaria redirecionar mesmo assim!\n\n` +
              `Isso demonstra falta de validação adequada.`
      });
    }
  };

  const handleSecureRedirect = () => {
    if (!redirectUrl.trim()) {
      setMessage({ 
        type: "idle", 
        text: "Por favor, digite uma URL de destino." 
      });
      return;
    }

    try {
      const url = new URL(redirectUrl.startsWith('http') ? redirectUrl : `https://${redirectUrl}`);
      const domain = url.hostname;

      // Validar contra whitelist
      const isTrusted = trustedDomains.some(trustedDomain => 
        domain === trustedDomain || domain.endsWith(`.${trustedDomain}`)
      );

      if (isTrusted) {
        setMessage({
          type: "success",
          text: `✅ REDIRECIONAMENTO SEGURO!\n\n` +
                `O domínio "${domain}" está na whitelist de domínios confiáveis.\n` +
                `Redirecionamento para: ${url.href}\n\n` +
                `A aplicação validou que este é um destino seguro antes de redirecionar.`
        });
      } else {
        setMessage({
          type: "warning",
          text: `🛡️ REDIRECIONAMENTO BLOQUEADO!\n\n` +
                `O domínio "${domain}" NÃO está na whitelist de domínios confiáveis.\n` +
                `Redirecionamento negado por questões de segurança.\n\n` +
                `Domínios confiáveis: ${trustedDomains.join(", ")}`
        });
      }
    } catch (error) {
      setMessage({
        type: "warning",
        text: `🛡️ URL INVÁLIDA DETECTADA!\n\n` +
              `A validação identificou que esta não é uma URL válida.\n` +
              `Redirecionamento bloqueado por questões de segurança.`
      });
    }
  };

  const exampleMaliciousUrls = [
    "https://malicious.com/fake-login",
    "https://phishing.com/steal-credentials",
    "https://evil.com/malware",
    "https://fake-bank.com/login",
    "javascript:alert('XSS')",
    "//attacker.com/phishing"
  ];

  const demoComponent = (
    <DemoBox 
      title="Redirecionamento Não Validado"
      description="Teste como URLs maliciosas podem ser usadas para ataques de phishing"
    >
      <div className="space-y-4">
        <Card className="bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Link2 className="h-5 w-5" />
              Simulador de Redirecionamento
            </CardTitle>
            <CardDescription>
              Digite uma URL de destino e teste o comportamento vulnerável vs. seguro
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  URL de Destino:
                </label>
                <Input
                  type="text"
                  placeholder="https://exemplo.com ou malicious.com"
                  value={redirectUrl}
                  onChange={(e) => setRedirectUrl(e.target.value)}
                  className="font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  💡 Experimente URLs maliciosas como: malicious.com, phishing.com, evil.com
                </p>
              </div>

              <div className="flex gap-3">
                <Button 
                  onClick={handleVulnerableRedirect}
                  variant="destructive"
                  className="flex-1"
                  disabled={!redirectUrl.trim()}
                >
                  <AlertTriangle className="mr-2 h-4 w-4" />
                  Redirecionar (Vulnerável)
                </Button>
                <Button 
                  onClick={handleSecureRedirect}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                  disabled={!redirectUrl.trim()}
                >
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Redirecionar (Seguro)
                </Button>
              </div>
            </div>

            {message.text && (
              <Alert 
                variant={
                  message.type === "danger" ? "destructive" : 
                  message.type === "warning" ? "default" : 
                  "default"
                }
                className={
                  message.type === "success" ? "border-green-500 bg-green-50 dark:bg-green-950" :
                  message.type === "warning" ? "border-amber-500 bg-amber-50 dark:bg-amber-950" :
                  ""
                }
              >
                {message.type === "danger" && <ShieldAlert className="h-4 w-4" />}
                {message.type === "warning" && <AlertTriangle className="h-4 w-4" />}
                {message.type === "success" && <CheckCircle2 className="h-4 w-4" />}
                <AlertDescription className="whitespace-pre-line text-sm">
                  {message.text}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        <Card className="bg-destructive/5 border-destructive/20">
          <CardHeader>
            <CardTitle className="text-destructive flex items-center gap-2">
              <ExternalLink className="h-5 w-5" />
              Exemplos de URLs Maliciosas
            </CardTitle>
            <CardDescription>
              URLs que um atacante poderia usar em ataques de phishing
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm font-semibold mb-2">Clique para testar:</p>
              <div className="space-y-2">
                {exampleMaliciousUrls.map((url, index) => (
                  <button
                    key={index}
                    onClick={() => setRedirectUrl(url)}
                    className="w-full text-left px-3 py-2 rounded-md bg-muted hover:bg-muted/80 transition-colors font-mono text-xs break-all"
                  >
                    {url}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card">
          <CardHeader>
            <CardTitle className="text-sm">Como o Ataque Funciona</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div className="bg-muted p-3 rounded-md">
                <p className="font-semibold mb-2">1️⃣ Atacante cria link malicioso:</p>
                <code className="text-xs break-all">
                  https://site-confiavel.com/redirect?url=https://malicious.com/fake-login
                </code>
              </div>
              <div className="bg-muted p-3 rounded-md">
                <p className="font-semibold mb-2">2️⃣ Vítima vê domínio confiável e clica:</p>
                <p className="text-muted-foreground text-xs">
                  "Este link começa com site-confiavel.com, deve ser seguro!"
                </p>
              </div>
              <div className="bg-muted p-3 rounded-md">
                <p className="font-semibold mb-2">3️⃣ Aplicação redireciona sem validar:</p>
                <p className="text-muted-foreground text-xs">
                  Usuário é enviado para o site malicioso do atacante
                </p>
              </div>
              <div className="bg-muted p-3 rounded-md">
                <p className="font-semibold mb-2">4️⃣ Phishing bem-sucedido:</p>
                <p className="text-muted-foreground text-xs">
                  Vítima digita credenciais em página falsa, dados são roubados
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-secondary/10 border-secondary/30">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Badge variant="secondary">Informação</Badge>
              Domínios Confiáveis (Whitelist)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {trustedDomains.map((domain) => (
                <Badge key={domain} variant="secondary">
                  {domain}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DemoBox>
  );

  return (
    <ActivityTemplate
      title="Redirecionamento Não Validado"
      subtitle="Aprenda sobre os riscos de redirecionamentos sem validação adequada"
      difficulty="Fácil"
      explanation="Redirecionamento Não Validado (Open Redirect) ocorre quando uma aplicação aceita parâmetros de URL controlados pelo usuário para redirecionar para outras páginas sem validar adequadamente o destino. Atacantes podem explorar isso criando links que parecem legítimos (começam com um domínio confiável) mas redirecionam para sites maliciosos. Isso é frequentemente usado em campanhas de phishing, onde a vítima confia no domínio inicial e clica no link, sendo redirecionada para uma página falsa que rouba credenciais ou instala malware. O ataque aproveita a reputação do site confiável para enganar usuários."
      demoComponent={demoComponent}
      attackSteps={[
        {
          number: 1,
          title: "Identificar Funcionalidade de Redirect",
          description: "O atacante encontra endpoints que aceitam parâmetros de redirecionamento, como /redirect?url=, /goto?dest=, /login?next=, ou similar."
        },
        {
          number: 2,
          title: "Testar Validação",
          description: "O atacante testa se a aplicação valida o destino, enviando URLs externas para verificar se o redirecionamento é permitido."
        },
        {
          number: 3,
          title: "Criar URL Maliciosa",
          description: "O atacante cria uma URL que combina o domínio confiável com redirecionamento para site malicioso: https://banco.com/redirect?url=https://banco-falso.com/login"
        },
        {
          number: 4,
          title: "Distribuir Link via Phishing",
          description: "O atacante envia o link por e-mail, SMS ou redes sociais. Vítimas veem o domínio confiável (banco.com) e clicam sem suspeitar."
        },
        {
          number: 5,
          title: "Coletar Credenciais",
          description: "Vítima é redirecionada para página falsa que imita o site real. Ao inserir credenciais, os dados são enviados para o atacante."
        }
      ]}
      preventionMeasures={[
        {
          title: "Whitelist de Domínios",
          description: "Mantenha uma lista de domínios confiáveis permitidos para redirecionamento. Rejeite qualquer URL que não corresponda à whitelist."
        },
        {
          title: "Validação Estrita de URLs",
          description: "Valide que a URL de destino é bem formada, usa protocolo seguro (https), e pertence ao mesmo domínio ou subdomínio da aplicação."
        },
        {
          title: "Evitar Parâmetros de URL Diretos",
          description: "Ao invés de aceitar URLs completas como parâmetros, use identificadores (IDs) que mapeiam para destinos pré-definidos no servidor."
        },
        {
          title: "Mostrar Aviso de Redirecionamento",
          description: "Para redirecionamentos externos inevitáveis, mostre uma página intermediária avisando o usuário que ele está saindo do site e mostrando o destino final."
        },
        {
          title: "Validar Protocolo",
          description: "Bloqueie protocolos perigosos como javascript:, data:, file:, vbscript: que podem ser usados para XSS ou outras explorações."
        },
        {
          title: "Usar Redirecionamento Relativo",
          description: "Quando possível, aceite apenas paths relativos (/dashboard, /profile) ao invés de URLs absolutas, eliminando o risco de redirecionamento externo."
        },
        {
          title: "Implementar Rate Limiting",
          description: "Limite a quantidade de redirecionamentos por IP/sessão para dificultar campanhas de phishing em massa através da sua aplicação."
        },
        {
          title: "Logging e Monitoramento",
          description: "Registre todos os redirecionamentos com origem, destino e IP do usuário. Monitore padrões suspeitos que podem indicar abuso da funcionalidade."
        }
      ]}
    />
  );
};

export default UnvalidatedRedirect;
