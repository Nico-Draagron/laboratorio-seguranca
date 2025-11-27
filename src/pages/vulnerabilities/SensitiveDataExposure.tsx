import { useState, useEffect, useRef } from "react";
import { ActivityTemplate } from "@/components/ActivityTemplate";
import { DemoBox } from "@/components/DemoBox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Terminal, Eye, EyeOff, AlertTriangle, CheckCircle2, Code } from "lucide-react";

const SensitiveDataExposure = () => {
  const [apiResponse, setApiResponse] = useState<any>(null);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [showSensitiveData, setShowSensitiveData] = useState(true);
  const consoleRef = useRef<HTMLDivElement>(null);

  // Simular chamada de API vulnerável
  const fetchVulnerableAPI = () => {
    setConsoleLogs([]);
    
    // Simular dados retornados pela API (VULNERÁVEL)
    const vulnerableData = {
      user: "Nicholas",
      email: "teste@example.com",
      token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6Ik5pY2hvbGFzIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
      password: "senha123",
      cpf: "123.456.789-00",
      creditCard: "4532-1234-5678-9010",
      apiKey: "sk_test_EXAMPLE_FakeKey123456789_DoNotUseInProduction",
      internalId: "USR_9876543210",
      salary: 15000,
      birthDate: "1990-05-15"
    };

    // Log COMPLETO no console (PÉSSIMA PRÁTICA!)
    const logMessage = `[API Response] ${JSON.stringify(vulnerableData, null, 2)}`;
    console.log(logMessage);
    
    addConsoleLog("🔴 Chamada à API: GET /api/user/profile");
    addConsoleLog(`🔴 Response completo logado no console do navegador:`);
    addConsoleLog(JSON.stringify(vulnerableData, null, 2));
    addConsoleLog("⚠️ DADOS SENSÍVEIS EXPOSTOS NO CONSOLE!");

    setApiResponse(vulnerableData);
  };

  // Simular chamada de API SEGURA
  const fetchSecureAPI = () => {
    setConsoleLogs([]);
    
    // Dados retornados pela API (APENAS o necessário)
    const secureData = {
      user: "Nicholas",
      email: "teste@example.com"
    };

    // Dados sensíveis que NÃO devem ser enviados ao frontend
    const internalData = {
      token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...", // Mantido apenas no backend
      password: "***", // Nunca retornar
      cpf: "***.***.***-**", // Mascarado
      creditCard: "****-****-****-9010", // Parcialmente mascarado
      apiKey: "sk_***", // Oculto
      internalId: "***", // Não exposto
      salary: "***", // Informação interna
      birthDate: "***" // Não necessário
    };

    // Log SANITIZADO (BOA PRÁTICA)
    const safeLog = {
      user: secureData.user,
      email: secureData.email.replace(/(.{3}).*(@.*)/, '$1***$2'), // Parcialmente mascarado
      timestamp: new Date().toISOString()
    };
    
    console.log(`[API Response] ${JSON.stringify(safeLog)}`);
    
    addConsoleLog("🟢 Chamada à API: GET /api/user/profile");
    addConsoleLog(`🟢 Response logado (sanitizado):`);
    addConsoleLog(JSON.stringify(safeLog, null, 2));
    addConsoleLog("✅ Apenas dados não sensíveis foram enviados ao frontend!");
    addConsoleLog("✅ Token JWT armazenado em httpOnly cookie (não acessível via JS)");

    setApiResponse(secureData);
  };

  const addConsoleLog = (message: string) => {
    setConsoleLogs(prev => [...prev, message]);
  };

  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [consoleLogs]);

  const maskSensitiveValue = (value: string, showFirst: number = 3) => {
    if (!showSensitiveData) {
      return "*".repeat(value.length);
    }
    return value;
  };

  const demoComponent = (
    <DemoBox 
      title="Exposição de Dados Sensíveis em API"
      description="Veja como dados sensíveis podem ser expostos através de APIs e logs"
    >
      <div className="space-y-4">
        <Card className="bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Code className="h-5 w-5" />
              Simulador de Chamadas de API
            </CardTitle>
            <CardDescription>
              Compare o comportamento de uma API vulnerável vs. uma API segura
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3">
              <Button 
                onClick={fetchVulnerableAPI}
                variant="destructive"
                className="flex-1"
              >
                <AlertTriangle className="mr-2 h-4 w-4" />
                API Vulnerável
              </Button>
              <Button 
                onClick={fetchSecureAPI}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                API Segura
              </Button>
            </div>

            {apiResponse && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-sm">Resposta da API:</h4>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSensitiveData(!showSensitiveData)}
                  >
                    {showSensitiveData ? (
                      <>
                        <EyeOff className="mr-2 h-3 w-3" />
                        Ocultar
                      </>
                    ) : (
                      <>
                        <Eye className="mr-2 h-3 w-3" />
                        Mostrar
                      </>
                    )}
                  </Button>
                </div>

                <div className="bg-muted p-4 rounded-md font-mono text-xs overflow-x-auto">
                  <pre>{JSON.stringify(apiResponse, null, 2)}</pre>
                </div>

                {Object.keys(apiResponse).length > 3 && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Dados Sensíveis Detectados:</strong> A API está retornando mais informações do que o necessário!
                      Tokens, senhas, CPF, cartões de crédito e outras informações sensíveis estão sendo expostas.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-amber-500/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Terminal className="h-5 w-5" />
              Console do Navegador (Logs)
            </CardTitle>
            <CardDescription>
              Verifique o que está sendo logado no console
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div 
              ref={consoleRef}
              className="bg-black text-green-400 p-4 rounded-md font-mono text-xs h-64 overflow-y-auto"
            >
              {consoleLogs.length === 0 ? (
                <p className="text-gray-500">Aguardando chamada de API...</p>
              ) : (
                consoleLogs.map((log, index) => (
                  <div key={index} className="mb-1">
                    {log}
                  </div>
                ))
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              💡 Dica: Abra o DevTools do navegador (F12) para ver os logs reais também!
            </p>
          </CardContent>
        </Card>

        <Card className="bg-destructive/5 border-destructive/20">
          <CardHeader>
            <CardTitle className="text-destructive">Tipos de Dados Sensíveis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              <Badge variant="destructive">Tokens/JWT</Badge>
              <Badge variant="destructive">Senhas</Badge>
              <Badge variant="destructive">API Keys</Badge>
              <Badge variant="destructive">CPF/SSN</Badge>
              <Badge variant="destructive">Cartões de Crédito</Badge>
              <Badge variant="destructive">Endereços</Badge>
              <Badge variant="destructive">Telefones</Badge>
              <Badge variant="destructive">Salários</Badge>
              <Badge variant="destructive">Dados Médicos</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </DemoBox>
  );

  return (
    <ActivityTemplate
      title="Exposição de Dados Sensíveis"
      subtitle="Aprenda sobre os riscos de expor dados sensíveis através de APIs e logs"
      difficulty="Médio"
      explanation="Exposição de Dados Sensíveis ocorre quando uma aplicação não protege adequadamente informações confidenciais, expondo-as através de APIs, logs, mensagens de erro ou armazenamento inseguro. Isso pode incluir tokens de autenticação, senhas, dados pessoais (CPF, cartões de crédito), informações financeiras e outras dados que deveriam ser mantidos privados. A exposição pode acontecer no frontend (JavaScript), em logs de servidor, em respostas de API que retornam mais dados do que o necessário, ou através de canais não criptografados. Isso viola princípios de privacidade como LGPD e GDPR e pode resultar em roubo de identidade, fraude financeira e acesso não autorizado."
      demoComponent={demoComponent}
      attackSteps={[
        {
          number: 1,
          title: "Análise de Tráfego de Rede",
          description: "O atacante usa ferramentas como DevTools do navegador, Burp Suite ou Wireshark para interceptar e analisar requisições HTTP/HTTPS entre o cliente e servidor."
        },
        {
          number: 2,
          title: "Identificação de Dados Sensíveis",
          description: "Ao examinar as respostas das APIs, o atacante encontra tokens JWT, senhas em texto plano, dados pessoais (CPF, cartões), API keys ou outras informações sensíveis sendo transmitidas desnecessariamente."
        },
        {
          number: 3,
          title: "Exploração de Logs Públicos",
          description: "O atacante verifica console logs do navegador, logs de erro expostos, ou até mesmo repositórios Git em busca de credenciais, tokens e chaves de API acidentalmente commitadas."
        },
        {
          number: 4,
          title: "Uso de Dados Roubados",
          description: "Com tokens/credentials capturados, o atacante pode se autenticar como outro usuário, acessar APIs privadas, realizar transações fraudulentas ou vender os dados na dark web."
        },
        {
          number: 5,
          title: "Escalação do Ataque",
          description: "Usando API keys ou tokens de admin encontrados, o atacante pode comprometer outros sistemas, acessar bancos de dados, ou realizar ataques em larga escala contra outros usuários."
        }
      ]}
      preventionMeasures={[
        {
          title: "Não Expor Tokens no Frontend",
          description: "Use httpOnly cookies para armazenar tokens JWT ao invés de localStorage. Tokens nunca devem ser expostos em JavaScript ou retornados em responses de API para o cliente."
        },
        {
          title: "Princípio do Menor Privilégio",
          description: "APIs devem retornar APENAS os dados que o frontend realmente precisa exibir. Não envie dados sensíveis que não serão utilizados (salário, dados internos, etc)."
        },
        {
          title: "Sanitização de Logs",
          description: "Implemente rotinas de scrubbing/sanitização em logs para remover automaticamente dados sensíveis antes de registrá-los. Use bibliotecas como 'pino-noir' ou 'log-scrubber'."
        },
        {
          title: "Mascaramento de Dados",
          description: "Ao exibir dados sensíveis, mostre apenas parcialmente (ex: CPF: ***.456.***-**, Cartão: ****-****-****-1234). Nunca exponha o valor completo no frontend."
        },
        {
          title: "Criptografia em Trânsito",
          description: "Use HTTPS/TLS para todas as comunicações. Implemente HTTP Strict Transport Security (HSTS) e certificate pinning em apps móveis para prevenir ataques man-in-the-middle."
        },
        {
          title: "Criptografia em Repouso",
          description: "Dados sensíveis armazenados em bancos de dados devem ser criptografados usando algoritmos fortes (AES-256). Senhas devem usar hashing com bcrypt/argon2, nunca encryption reversível."
        },
        {
          title: "Remover Logs de Produção",
          description: "Desabilite console.log em produção. Use níveis de log apropriados (error, warn, info) e configure para que logs sensíveis não sejam escritos em ambientes de produção."
        },
        {
          title: "Varredura de Secrets",
          description: "Use ferramentas como GitGuardian, TruffleHog ou git-secrets para escanear repositórios e prevenir commit acidental de API keys, senhas e tokens no código fonte."
        }
      ]}
    />
  );
};

export default SensitiveDataExposure;
