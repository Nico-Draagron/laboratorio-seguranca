import { useState } from "react";
import { ActivityTemplate } from "@/components/ActivityTemplate";
import { DemoBox } from "@/components/DemoBox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Globe, Lock, Unlock, AlertTriangle, CheckCircle2, Key, Users, Database, Shield } from "lucide-react";

const PublicAPIExposure = () => {
  const [apiKey, setApiKey] = useState("");
  const [apiResponse, setApiResponse] = useState<any>(null);
  const [requestCount, setRequestCount] = useState(0);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [selectedEndpoint, setSelectedEndpoint] = useState("");

  // Simular dados "sensíveis" que estariam expostos
  const sensitiveData = {
    users: [
      { id: 1, name: "Admin User", email: "admin@company.com", role: "admin", salary: 150000, ssn: "123-45-6789" },
      { id: 2, name: "John Doe", email: "john@company.com", role: "user", salary: 80000, ssn: "987-65-4321" },
      { id: 3, name: "Jane Smith", email: "jane@company.com", role: "user", salary: 90000, ssn: "456-78-9012" }
    ],
    secrets: {
      database_password: "super_secret_password_123",
      api_keys: ["sk_live_abc123", "sk_test_xyz789"],
      internal_urls: ["https://internal-admin.company.com", "https://db-backup.company.com"]
    },
    transactions: [
      { id: 1, user: "John Doe", amount: 5000, card: "4532-****-****-1234" },
      { id: 2, user: "Jane Smith", amount: 3500, card: "5412-****-****-5678" }
    ]
  };

  const validApiKey = "sk_live_valid_key_12345";

  // Simular chamada a API desprotegida
  const callVulnerableAPI = (endpoint: string) => {
    setSelectedEndpoint(endpoint);
    setRequestCount(prev => prev + 1);

    // Sem autenticação - retorna dados sensíveis direto!
    switch(endpoint) {
      case "/api/users":
        setApiResponse({
          success: true,
          data: sensitiveData.users,
          warning: "⚠️ Todos os dados de usuários foram expostos sem autenticação!"
        });
        break;
      case "/api/secrets":
        setApiResponse({
          success: true,
          data: sensitiveData.secrets,
          warning: "🚨 CRÍTICO: Senhas e chaves de API expostas publicamente!"
        });
        break;
      case "/api/transactions":
        setApiResponse({
          success: true,
          data: sensitiveData.transactions,
          warning: "⚠️ Dados financeiros sensíveis acessíveis sem permissão!"
        });
        break;
    }
  };

  // Simular chamada a API protegida
  const callSecureAPI = (endpoint: string) => {
    setSelectedEndpoint(endpoint);
    setRequestCount(prev => prev + 1);

    // Verificar rate limiting (máximo 5 requisições)
    if (requestCount >= 5) {
      setIsRateLimited(true);
      setApiResponse({
        success: false,
        error: "Rate limit exceeded",
        message: "Você atingiu o limite de requisições. Tente novamente em 60 segundos.",
        remaining: 0
      });
      return;
    }

    // Verificar autenticação
    if (!apiKey || apiKey !== validApiKey) {
      setApiResponse({
        success: false,
        error: "Unauthorized",
        message: "API key inválida ou ausente. Forneça uma chave válida no header Authorization.",
        status: 401
      });
      return;
    }

    // API key válida - retornar dados filtrados
    switch(endpoint) {
      case "/api/users":
        const publicUsers = sensitiveData.users.map(u => ({
          id: u.id,
          name: u.name,
          email: u.email.replace(/(.{3}).*(@.*)/, '$1***$2'),
          role: u.role
          // salary e ssn omitidos
        }));
        setApiResponse({
          success: true,
          data: publicUsers,
          message: "✅ Dados sanitizados retornados. Informações sensíveis foram removidas."
        });
        break;
      case "/api/secrets":
        setApiResponse({
          success: false,
          error: "Forbidden",
          message: "Você não tem permissão para acessar este endpoint. Apenas admins podem acessar.",
          status: 403
        });
        break;
      case "/api/transactions":
        setApiResponse({
          success: false,
          error: "Forbidden",
          message: "Acesso negado. Este endpoint requer permissões de admin ou ownership do recurso.",
          status: 403
        });
        break;
    }
  };

  const resetDemo = () => {
    setApiKey("");
    setApiResponse(null);
    setRequestCount(0);
    setIsRateLimited(false);
    setSelectedEndpoint("");
  };

  const endpoints = [
    { path: "/api/users", description: "Lista todos os usuários", sensitivity: "Alto" },
    { path: "/api/secrets", description: "Configurações e credenciais", sensitivity: "Crítico" },
    { path: "/api/transactions", description: "Transações financeiras", sensitivity: "Alto" }
  ];

  const demoComponent = (
    <DemoBox 
      title="Exploração de API Pública"
      description="Compare APIs desprotegidas vs. APIs com autenticação e rate limiting"
    >
      <div className="space-y-4">
        <Tabs defaultValue="vulnerable" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="vulnerable">🔴 API Desprotegida</TabsTrigger>
            <TabsTrigger value="protected">🛡️ API Protegida</TabsTrigger>
          </TabsList>

          <TabsContent value="vulnerable" className="space-y-4">
            <Card className="bg-destructive/10 border-destructive/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Unlock className="h-5 w-5 text-destructive" />
                  API Sem Autenticação
                </CardTitle>
                <CardDescription>
                  Endpoints públicos sem verificação de identidade ou permissões
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Vulnerável!</strong> Qualquer pessoa pode acessar estes endpoints sem autenticação.
                  </AlertDescription>
                </Alert>

                <div>
                  <h4 className="text-sm font-semibold mb-3">Endpoints Disponíveis:</h4>
                  <div className="space-y-2">
                    {endpoints.map((endpoint) => (
                      <div key={endpoint.path} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div className="flex-1">
                          <code className="text-xs font-mono block">{endpoint.path}</code>
                          <p className="text-xs text-muted-foreground mt-1">{endpoint.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="destructive" className="text-xs">
                            {endpoint.sensitivity}
                          </Badge>
                          <Button
                            onClick={() => callVulnerableAPI(endpoint.path)}
                            variant="destructive"
                            size="sm"
                          >
                            <Globe className="mr-1 h-3 w-3" />
                            GET
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-muted p-4 rounded-md">
                  <h4 className="font-semibold text-sm mb-2">Código Backend Vulnerável:</h4>
                  <pre className="text-xs bg-black text-green-400 p-3 rounded overflow-x-auto">
{`// ❌ VULNERÁVEL - Sem autenticação
app.get('/api/users', (req, res) => {
  // Nenhuma verificação de auth!
  const users = db.getAllUsers();
  res.json(users); // Retorna TUDO
});

app.get('/api/secrets', (req, res) => {
  // Credenciais expostas publicamente!
  res.json({
    db_password: process.env.DB_PASSWORD,
    api_keys: process.env.API_KEYS
  });
});`}
                  </pre>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="protected" className="space-y-4">
            <Card className="bg-green-50 dark:bg-green-950 border-green-500/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="h-5 w-5 text-green-600" />
                  API Com Autenticação e Rate Limiting
                </CardTitle>
                <CardDescription>
                  Endpoints protegidos com API key, permissões e limite de taxa
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert className="border-green-500 bg-green-100 dark:bg-green-900">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertDescription>
                    <strong>Protegido!</strong> Autenticação obrigatória, rate limiting e controle de acesso implementados.
                  </AlertDescription>
                </Alert>

                <div>
                  <label className="text-sm font-medium mb-2 flex items-center gap-2">
                    <Key className="h-4 w-4" />
                    API Key (Authentication):
                  </label>
                  <Input
                    type="text"
                    placeholder="Digite a API key (sk_live_valid_key_12345)"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    💡 API Key válida: <code className="bg-muted px-2 py-0.5 rounded">sk_live_valid_key_12345</code>
                  </p>
                </div>

                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    <span className="text-sm font-medium">Requisições restantes:</span>
                  </div>
                  <Badge variant={isRateLimited ? "destructive" : "secondary"}>
                    {isRateLimited ? "Limite atingido" : `${5 - requestCount} / 5`}
                  </Badge>
                </div>

                <div>
                  <h4 className="text-sm font-semibold mb-3">Endpoints Protegidos:</h4>
                  <div className="space-y-2">
                    {endpoints.map((endpoint) => (
                      <div key={endpoint.path} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div className="flex-1">
                          <code className="text-xs font-mono block">{endpoint.path}</code>
                          <p className="text-xs text-muted-foreground mt-1">{endpoint.description}</p>
                        </div>
                        <Button
                          onClick={() => callSecureAPI(endpoint.path)}
                          className="bg-green-600 hover:bg-green-700"
                          size="sm"
                          disabled={isRateLimited}
                        >
                          <Shield className="mr-1 h-3 w-3" />
                          GET
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-muted p-4 rounded-md">
                  <h4 className="font-semibold text-sm mb-2">Código Backend Seguro:</h4>
                  <pre className="text-xs bg-black text-green-400 p-3 rounded overflow-x-auto">
{`// ✅ SEGURO - Com autenticação e rate limiting
const authMiddleware = (req, res, next) => {
  const apiKey = req.headers['authorization'];
  if (!apiKey || !isValidKey(apiKey)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.user = getUserByApiKey(apiKey);
  next();
};

const rateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 5 // máximo 5 requisições
});

app.get('/api/users', 
  authMiddleware, 
  rateLimiter, 
  (req, res) => {
    // Retorna apenas dados públicos
    const users = db.getAllUsers().map(u => ({
      id: u.id,
      name: u.name,
      email: maskEmail(u.email)
      // salary, ssn omitidos
    }));
    res.json(users);
});

app.get('/api/secrets', 
  authMiddleware, 
  requireAdmin, 
  (req, res) => {
    if (!req.user.isAdmin) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    // Apenas admins acessam
    res.json(getSecrets());
});`}
                  </pre>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Resposta da API */}
        {apiResponse && (
          <Card className={apiResponse.success ? "bg-card" : "bg-destructive/5 border-destructive/20"}>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Database className="h-4 w-4" />
                Resposta da API: {selectedEndpoint}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="bg-black text-green-400 p-4 rounded-lg font-mono text-xs overflow-x-auto">
                <pre>{JSON.stringify(apiResponse, null, 2)}</pre>
              </div>

              {apiResponse.warning && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{apiResponse.warning}</AlertDescription>
                </Alert>
              )}

              {apiResponse.message && apiResponse.success && (
                <Alert className="border-green-500 bg-green-50 dark:bg-green-950">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertDescription>{apiResponse.message}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        )}

        <Button onClick={resetDemo} variant="outline" size="sm" className="w-full">
          Resetar Demonstração
        </Button>

        {/* Exemplos de Exploração */}
        <Card className="bg-muted">
          <CardHeader>
            <CardTitle className="text-sm">Como Atacantes Exploram APIs Públicas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="bg-background p-3 rounded-md">
              <p className="font-semibold mb-2">1️⃣ Enumeração de Endpoints:</p>
              <code className="text-xs block">
                curl https://api.vulnerable.com/users<br/>
                curl https://api.vulnerable.com/admin<br/>
                curl https://api.vulnerable.com/secrets
              </code>
            </div>

            <div className="bg-background p-3 rounded-md">
              <p className="font-semibold mb-2">2️⃣ Scraping de Dados em Massa:</p>
              <p className="text-xs text-muted-foreground">
                Sem rate limiting, atacantes podem fazer milhares de requisições e coletar todos os dados disponíveis.
              </p>
            </div>

            <div className="bg-background p-3 rounded-md">
              <p className="font-semibold mb-2">3️⃣ Descoberta de Informações Sensíveis:</p>
              <p className="text-xs text-muted-foreground">
                APIs mal configuradas podem expor senhas, tokens, dados pessoais (CPF, cartões), e informações corporativas.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </DemoBox>
  );

  return (
    <ActivityTemplate
      title="Exposição de API Pública"
      subtitle="Aprenda sobre os riscos de APIs sem autenticação e proteção adequada"
      difficulty="Médio"
      explanation="Exposição de API Pública ocorre quando endpoints de API são deixados acessíveis publicamente sem autenticação, autorização ou rate limiting adequados. Isso permite que qualquer pessoa na internet possa acessar, enumerar e extrair dados sensíveis. Muitas vezes, desenvolvedores expõem APIs administrativas ou de debug sem perceber, ou implementam autenticação apenas no frontend (facilmente contornável). Atacantes podem usar ferramentas automatizadas para descobrir endpoints expostos, coletar dados em massa, abusar de funcionalidades e até mesmo modificar informações se não houver validação de permissões. Casos reais incluem vazamentos massivos de dados de usuários, credenciais de banco de dados e chaves de API expostas publicamente."
      demoComponent={demoComponent}
      attackSteps={[
        {
          number: 1,
          title: "Reconhecimento e Descoberta",
          description: "O atacante usa ferramentas como Postman, Burp Suite ou scripts automatizados para descobrir endpoints de API. Testa URLs comuns: /api/users, /api/admin, /api/config, /v1/, /graphql, etc."
        },
        {
          number: 2,
          title: "Teste de Autenticação",
          description: "O atacante verifica se os endpoints exigem autenticação. Envia requisições sem tokens/API keys para ver se consegue acessar dados. Testa diferentes métodos HTTP (GET, POST, PUT, DELETE)."
        },
        {
          number: 3,
          title: "Enumeração de Dados",
          description: "Ao encontrar endpoint desprotegido, o atacante enumera todos os recursos possíveis. Testa IDs sequenciais (/api/users/1, /api/users/2, etc) ou usa parâmetros de paginação para coletar tudo."
        },
        {
          number: 4,
          title: "Coleta em Massa (Scraping)",
          description: "Sem rate limiting, o atacante cria scripts que fazem milhares de requisições automaticamente, coletando todos os dados disponíveis: usuários, emails, senhas, transações, etc."
        },
        {
          number: 5,
          title: "Exploração de Dados Sensíveis",
          description: "Com os dados coletados, o atacante pode vender informações na dark web, usar para phishing, comprometer contas, ou realizar ataques direcionados contra usuários específicos."
        }
      ]}
      preventionMeasures={[
        {
          title: "Autenticação Obrigatória (API Keys/JWT)",
          description: "Implemente autenticação em TODOS os endpoints. Use API keys, JWT tokens ou OAuth 2.0. Nunca deixe endpoints administrativos ou sensíveis acessíveis publicamente sem credenciais válidas."
        },
        {
          title: "Autorização e Controle de Acesso (RBAC)",
          description: "Verifique não apenas SE o usuário está autenticado, mas também SE ele tem PERMISSÃO para acessar aquele recurso específico. Implemente Role-Based Access Control (admin, user, readonly)."
        },
        {
          title: "Rate Limiting e Throttling",
          description: "Limite a quantidade de requisições por IP/usuário/API key. Use ferramentas como express-rate-limit, nginx rate limiting ou serviços como Cloudflare. Exemplo: máximo 100 req/min por IP."
        },
        {
          title: "Validação de Input e Output",
          description: "Valide todos os parâmetros de entrada. Não retorne mais dados do que o necessário - filtre campos sensíveis (senhas, tokens, dados pessoais) antes de enviar resposta."
        },
        {
          title: "CORS Configurado Corretamente",
          description: "Configure Cross-Origin Resource Sharing (CORS) para permitir apenas domínios confiáveis. Nunca use Access-Control-Allow-Origin: * em produção para APIs sensíveis."
        },
        {
          title: "API Gateway e WAF",
          description: "Use API Gateway (AWS API Gateway, Kong, Apigee) para centralizar autenticação, rate limiting e logging. Implemente Web Application Firewall (WAF) para bloquear padrões suspeitos."
        },
        {
          title: "Monitoramento e Logging",
          description: "Registre todas as requisições de API com timestamp, IP, user-agent, endpoint acessado. Configure alertas para padrões anormais (muitas requisições, acessos a endpoints sensíveis)."
        },
        {
          title: "Documentação e Versionamento",
          description: "Mantenha documentação clara de quais endpoints são públicos vs. privados. Use versionamento de API (/v1/, /v2/) e deprecie versões antigas corretamente. Remova endpoints de debug em produção."
        }
      ]}
    />
  );
};

export default PublicAPIExposure;
