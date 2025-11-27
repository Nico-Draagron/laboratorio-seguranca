import { useState } from "react";
import { ActivityTemplate } from "@/components/ActivityTemplate";
import { DemoBox } from "@/components/DemoBox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, AlertTriangle, DollarSign, UserX, Code, ExternalLink, CheckCircle2 } from "lucide-react";

const CSRFAttack = () => {
  const [balance, setBalance] = useState(1000);
  const [accountStatus, setAccountStatus] = useState("active");
  const [activityLog, setActivityLog] = useState<Array<{ time: string; action: string; status: string }>>([]);
  const [csrfToken, setCsrfToken] = useState("");
  const [isProtected, setIsProtected] = useState(false);

  // Gerar token CSRF
  const generateCSRFToken = () => {
    const token = Math.random().toString(36).substring(2) + Date.now().toString(36);
    setCsrfToken(token);
    setIsProtected(true);
    addLog("Token CSRF gerado", "success");
  };

  const addLog = (action: string, status: string) => {
    const time = new Date().toLocaleTimeString();
    setActivityLog(prev => [{ time, action, status }, ...prev].slice(0, 10));
  };

  // Ação sensível SEM proteção CSRF
  const transferMoneyVulnerable = (amount: number, origin: string = "user") => {
    if (origin === "external") {
      addLog(`🚨 Tentativa de transferência de $${amount} de site EXTERNO (CSRF Attack!)`, "danger");
      setBalance(prev => prev - amount);
      addLog(`❌ Transferência executada sem validação! Novo saldo: $${balance - amount}`, "danger");
    } else {
      addLog(`Transferência de $${amount} realizada`, "success");
      setBalance(prev => prev - amount);
    }
  };

  // Ação sensível COM proteção CSRF
  const transferMoneyProtected = (amount: number, token: string, origin: string = "user") => {
    if (origin === "external") {
      addLog(`🛡️ Tentativa de transferência de $${amount} de site EXTERNO bloqueada!`, "warning");
      
      if (token !== csrfToken) {
        addLog(`❌ Token CSRF inválido ou ausente. Ataque CSRF bloqueado!`, "success");
        return;
      }
    }
    
    if (token === csrfToken) {
      addLog(`✅ Token CSRF validado. Transferência de $${amount} aprovada`, "success");
      setBalance(prev => prev - amount);
    } else {
      addLog(`❌ Token CSRF inválido. Ação bloqueada!`, "warning");
    }
  };

  // Simular ataque de site malicioso
  const simulateCSRFAttack = () => {
    addLog("⚠️ Você visitou um site malicioso (attacker.com)", "warning");
    addLog("🔴 Site malicioso enviando requisição automática...", "danger");
    
    setTimeout(() => {
      if (isProtected) {
        transferMoneyProtected(500, "", "external");
      } else {
        transferMoneyVulnerable(500, "external");
      }
    }, 1000);
  };

  // Desativar conta (ação sensível)
  const deactivateAccount = (token?: string) => {
    if (isProtected && token !== csrfToken) {
      addLog("❌ Tentativa de desativar conta bloqueada: Token CSRF inválido", "success");
      return;
    }
    
    setAccountStatus("deactivated");
    addLog("⚠️ Conta desativada", "danger");
  };

  const resetDemo = () => {
    setBalance(1000);
    setAccountStatus("active");
    setActivityLog([]);
    setCsrfToken("");
    setIsProtected(false);
    addLog("Demo resetada", "success");
  };

  const demoComponent = (
    <DemoBox 
      title="Ataque CSRF (Cross-Site Request Forgery)"
      description="Veja como um site malicioso pode executar ações em seu nome sem o seu conhecimento"
    >
      <div className="space-y-4">
        <Tabs defaultValue="vulnerable" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="vulnerable">🔴 Aplicação Vulnerável</TabsTrigger>
            <TabsTrigger value="protected">🛡️ Aplicação Protegida</TabsTrigger>
          </TabsList>

          <TabsContent value="vulnerable" className="space-y-4">
            <Card className="bg-card border-destructive/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                  Banco Virtual (SEM Proteção CSRF)
                </CardTitle>
                <CardDescription>
                  Esta aplicação não valida a origem das requisições
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted p-4 rounded-md">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">Saldo da Conta:</span>
                    <span className="text-2xl font-bold text-green-600">${balance}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Status:</span>
                    <Badge variant={accountStatus === "active" ? "default" : "destructive"}>
                      {accountStatus === "active" ? "Ativa" : "Desativada"}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-2">
                  <Button 
                    onClick={() => {
                      setIsProtected(false);
                      transferMoneyVulnerable(100);
                    }}
                    className="w-full"
                    disabled={accountStatus !== "active"}
                  >
                    <DollarSign className="mr-2 h-4 w-4" />
                    Transferir $100 (Ação Legítima)
                  </Button>
                  
                  <Button 
                    onClick={() => {
                      setIsProtected(false);
                      deactivateAccount();
                    }}
                    variant="outline"
                    className="w-full"
                    disabled={accountStatus !== "active"}
                  >
                    <UserX className="mr-2 h-4 w-4" />
                    Desativar Conta
                  </Button>
                </div>

                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Vulnerável!</strong> Esta aplicação não possui proteção CSRF. 
                    Qualquer site pode enviar requisições em seu nome.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            <Card className="bg-destructive/10 border-destructive">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                  <ExternalLink className="h-5 w-5" />
                  Site Malicioso (attacker.com)
                </CardTitle>
                <CardDescription>
                  Simula um site que você visitou por engano
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm">
                    Este site contém código malicioso que automaticamente envia requisições 
                    para o banco virtual em seu nome:
                  </p>
                  
                  <div className="bg-black p-3 rounded-md font-mono text-xs text-green-400 overflow-x-auto">
                    <pre>{`<!-- Código escondido no site malicioso -->
<img src="https://banco.com/transfer?to=attacker&amount=500" />
<form action="https://banco.com/delete-account" method="POST">
  <script>document.forms[0].submit()</script>
</form>`}</pre>
                  </div>

                  <Button 
                    onClick={() => {
                      setIsProtected(false);
                      simulateCSRFAttack();
                    }}
                    variant="destructive"
                    className="w-full"
                    disabled={accountStatus !== "active"}
                  >
                    <AlertTriangle className="mr-2 h-4 w-4" />
                    Simular Visita ao Site Malicioso
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="protected" className="space-y-4">
            <Card className="bg-card border-green-500/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-green-600" />
                  Banco Virtual (COM Proteção CSRF)
                </CardTitle>
                <CardDescription>
                  Esta aplicação usa tokens CSRF e SameSite cookies
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted p-4 rounded-md">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">Saldo da Conta:</span>
                    <span className="text-2xl font-bold text-green-600">${balance}</span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">Status:</span>
                    <Badge variant={accountStatus === "active" ? "default" : "destructive"}>
                      {accountStatus === "active" ? "Ativa" : "Desativada"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm">CSRF Token:</span>
                    <code className="text-xs bg-background px-2 py-1 rounded">
                      {csrfToken || "Não gerado"}
                    </code>
                  </div>
                </div>

                {!csrfToken && (
                  <Button 
                    onClick={generateCSRFToken}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    <Shield className="mr-2 h-4 w-4" />
                    Gerar Token CSRF (Habilitar Proteção)
                  </Button>
                )}

                {csrfToken && (
                  <div className="space-y-2">
                    <Button 
                      onClick={() => transferMoneyProtected(100, csrfToken)}
                      className="w-full bg-green-600 hover:bg-green-700"
                      disabled={accountStatus !== "active"}
                    >
                      <DollarSign className="mr-2 h-4 w-4" />
                      Transferir $100 (Com Token CSRF)
                    </Button>
                    
                    <Button 
                      onClick={() => deactivateAccount(csrfToken)}
                      variant="outline"
                      className="w-full"
                      disabled={accountStatus !== "active"}
                    >
                      <UserX className="mr-2 h-4 w-4" />
                      Desativar Conta (Com Token CSRF)
                    </Button>
                  </div>
                )}

                <Alert className="border-green-500 bg-green-50 dark:bg-green-950">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertDescription>
                    <strong>Protegido!</strong> Todas as requisições são validadas com token CSRF. 
                    Sites externos não conseguem forjar requisições.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            <Card className="bg-destructive/10 border-destructive">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                  <ExternalLink className="h-5 w-5" />
                  Site Malicioso (Tentativa de Ataque)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm">
                    O site malicioso tenta enviar requisições, mas será bloqueado pela proteção CSRF:
                  </p>

                  <Button 
                    onClick={() => {
                      setIsProtected(true);
                      simulateCSRFAttack();
                    }}
                    variant="destructive"
                    className="w-full"
                    disabled={accountStatus !== "active" || !csrfToken}
                  >
                    <AlertTriangle className="mr-2 h-4 w-4" />
                    Simular Ataque (Será Bloqueado)
                  </Button>

                  {!csrfToken && (
                    <p className="text-xs text-muted-foreground">
                      * Gere um token CSRF primeiro para testar a proteção
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Card className="bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <Code className="h-4 w-4" />
              Log de Atividades
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1 max-h-64 overflow-y-auto">
              {activityLog.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhuma atividade registrada</p>
              ) : (
                activityLog.map((log, index) => (
                  <div 
                    key={index} 
                    className={`text-xs p-2 rounded ${
                      log.status === 'danger' ? 'bg-destructive/10 text-destructive' :
                      log.status === 'warning' ? 'bg-amber-500/10 text-amber-600' :
                      log.status === 'success' ? 'bg-green-500/10 text-green-600' :
                      'bg-muted'
                    }`}
                  >
                    <span className="font-mono">[{log.time}]</span> {log.action}
                  </div>
                ))
              )}
            </div>
            <Button 
              onClick={resetDemo}
              variant="outline"
              size="sm"
              className="w-full mt-3"
            >
              Resetar Demo
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-muted">
          <CardHeader>
            <CardTitle className="text-sm">Como Funciona o Ataque CSRF?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex gap-2">
              <span className="font-bold">1.</span>
              <p>Vítima faz login no banco.com e recebe um cookie de sessão</p>
            </div>
            <div className="flex gap-2">
              <span className="font-bold">2.</span>
              <p>Vítima visita site malicioso (attacker.com) em outra aba</p>
            </div>
            <div className="flex gap-2">
              <span className="font-bold">3.</span>
              <p>Site malicioso contém código que envia requisições para banco.com</p>
            </div>
            <div className="flex gap-2">
              <span className="font-bold">4.</span>
              <p>Navegador automaticamente inclui o cookie de sessão do banco.com</p>
            </div>
            <div className="flex gap-2">
              <span className="font-bold">5.</span>
              <p>Servidor executa a ação (transferência) pensando que é legítima</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </DemoBox>
  );

  return (
    <ActivityTemplate
      title="Ataque CSRF (Cross-Site Request Forgery)"
      subtitle="Aprenda como sites maliciosos podem executar ações em seu nome"
      difficulty="Médio"
      explanation="CSRF (Cross-Site Request Forgery) é um ataque onde um site malicioso engana o navegador da vítima para enviar requisições não autorizadas para outro site onde a vítima está autenticada. O ataque explora o fato de que navegadores automaticamente incluem cookies (incluindo cookies de sessão) em todas as requisições para um domínio, mesmo quando a requisição se origina de outro site. Isso permite que atacantes executem ações sensíveis como transferências bancárias, mudanças de senha, ou exclusão de conta em nome da vítima, sem o conhecimento dela. O ataque é especialmente perigoso porque a requisição maliciosa é indistinguível de uma requisição legítima do ponto de vista do servidor."
      demoComponent={demoComponent}
      attackSteps={[
        {
          number: 1,
          title: "Vítima Faz Login",
          description: "A vítima se autentica em um site legítimo (ex: banco.com) e recebe um cookie de sessão que fica armazenado no navegador."
        },
        {
          number: 2,
          title: "Navegação para Site Malicioso",
          description: "Enquanto ainda autenticada, a vítima visita um site malicioso (attacker.com) - pode ser através de e-mail de phishing, anúncio malicioso, ou link em redes sociais."
        },
        {
          number: 3,
          title: "Código Malicioso Executa",
          description: "O site malicioso contém código JavaScript ou tags HTML (<img>, <form>) que automaticamente enviam requisições para o site legítimo (banco.com/transfer?amount=1000&to=attacker)."
        },
        {
          number: 4,
          title: "Cookies São Incluídos Automaticamente",
          description: "O navegador automaticamente anexa os cookies de sessão do banco.com à requisição maliciosa, fazendo parecer que é uma ação legítima da vítima."
        },
        {
          number: 5,
          title: "Servidor Executa Ação Maliciosa",
          description: "O servidor do banco.com vê uma requisição autenticada válida e executa a transferência de dinheiro, sem saber que foi forjada por um site malicioso."
        }
      ]}
      preventionMeasures={[
        {
          title: "CSRF Tokens (Synchronizer Token)",
          description: "Gere um token único e imprevisível para cada sessão/requisição. Inclua o token em formulários como campo oculto e valide no servidor. Sites maliciosos não conseguem obter o token legítimo."
        },
        {
          title: "SameSite Cookies",
          description: "Configure cookies com atributo SameSite=Strict ou SameSite=Lax. Isso impede que navegadores enviem cookies em requisições cross-site, bloqueando CSRF automaticamente."
        },
        {
          title: "Double Submit Cookie",
          description: "Envie o token CSRF tanto em um cookie quanto em um campo de formulário/header. Valide no servidor que ambos correspondem. Atacantes não podem ler ou definir cookies de outros domínios."
        },
        {
          title: "Custom Request Headers",
          description: "Para APIs, exija headers customizados (ex: X-Requested-With: XMLHttpRequest). JavaScript cross-origin não pode adicionar headers customizados sem CORS, bloqueando ataques CSRF."
        },
        {
          title: "Verificar Origin/Referer Headers",
          description: "Valide que os headers Origin e Referer da requisição correspondem ao domínio esperado. Rejeite requisições de origens não confiáveis (cuidado: alguns proxies removem esses headers)."
        },
        {
          title: "Re-autenticação Para Ações Sensíveis",
          description: "Para ações críticas (transferências, mudança de senha), exija que o usuário re-insira a senha ou um código de verificação, mesmo se já estiver autenticado."
        },
        {
          title: "Usar Métodos HTTP Corretos",
          description: "Use POST/PUT/DELETE para ações que modificam estado, nunca GET. Configure CORS apropriadamente para prevenir requisições cross-origin não autorizadas."
        },
        {
          title: "Framework Built-in Protection",
          description: "Use proteções CSRF integradas em frameworks modernos (Django CSRF middleware, Laravel CSRF protection, ASP.NET Anti-Forgery tokens). Não desabilite essas proteções."
        }
      ]}
    />
  );
};

export default CSRFAttack;
