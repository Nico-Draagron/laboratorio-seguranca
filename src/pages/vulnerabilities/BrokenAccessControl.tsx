import { useState } from "react";
import { ActivityTemplate } from "@/components/ActivityTemplate";
import { DemoBox } from "@/components/DemoBox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShieldAlert, Lock, Unlock, User, UserCog, Crown, AlertTriangle, CheckCircle2, Eye } from "lucide-react";

const BrokenAccessControl = () => {
  const [currentUser, setCurrentUser] = useState<"guest" | "user" | "admin">("guest");
  const [accessLogs, setAccessLogs] = useState<Array<{ time: string; action: string; result: string }>>([]);
  const [isProtected, setIsProtected] = useState(false);

  const addLog = (action: string, result: "success" | "denied" | "warning") => {
    const time = new Date().toLocaleTimeString();
    setAccessLogs(prev => [{ time, action, result }, ...prev].slice(0, 10));
  };

  // Simular acesso vulnerável (sem verificação)
  const accessAdminVulnerable = () => {
    addLog(`Usuário "${currentUser}" tentou acessar /admin`, "warning");
    addLog("🚨 Acesso PERMITIDO sem verificação de permissão!", "warning");
    return true;
  };

  // Simular acesso protegido (com verificação)
  const accessAdminProtected = () => {
    addLog(`Usuário "${currentUser}" tentou acessar /admin`, currentUser === "admin" ? "success" : "denied");
    
    if (currentUser === "admin") {
      addLog("✅ Permissões verificadas: Acesso PERMITIDO", "success");
      return true;
    } else {
      addLog(`❌ Acesso NEGADO: Usuário não tem role "admin"`, "denied");
      return false;
    }
  };

  // Simular acesso a dados de outro usuário (IDOR)
  const accessUserData = (userId: number, isVulnerable: boolean) => {
    const currentUserId = currentUser === "user" ? 123 : currentUser === "admin" ? 1 : 0;
    
    if (isVulnerable) {
      addLog(`Acessando dados do usuário #${userId} (sem validação)`, "warning");
      addLog("🚨 Dados retornados sem verificar se pertence ao usuário!", "warning");
      return true;
    } else {
      if (currentUser === "admin" || currentUserId === userId) {
        addLog(`Acessando dados do usuário #${userId}`, "success");
        addLog("✅ Acesso autorizado", "success");
        return true;
      } else {
        addLog(`Tentativa de acessar dados do usuário #${userId}`, "denied");
        addLog(`❌ NEGADO: Usuário atual (#${currentUserId}) não tem permissão`, "denied");
        return false;
      }
    }
  };

  const resetDemo = () => {
    setCurrentUser("guest");
    setAccessLogs([]);
    setIsProtected(false);
  };

  const demoComponent = (
    <DemoBox 
      title="Controle de Acesso Quebrado (Broken Access Control)"
      description="Veja como permissões mal configuradas permitem acesso indevido a recursos protegidos"
    >
      <div className="space-y-4">
        {/* Seleção de Usuário */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle className="text-sm">Simular Login Como:</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Button
                onClick={() => setCurrentUser("guest")}
                variant={currentUser === "guest" ? "default" : "outline"}
                size="sm"
                className="flex-1"
              >
                <User className="mr-2 h-4 w-4" />
                Visitante
              </Button>
              <Button
                onClick={() => setCurrentUser("user")}
                variant={currentUser === "user" ? "default" : "outline"}
                size="sm"
                className="flex-1"
              >
                <UserCog className="mr-2 h-4 w-4" />
                Usuário (#123)
              </Button>
              <Button
                onClick={() => setCurrentUser("admin")}
                variant={currentUser === "admin" ? "default" : "outline"}
                size="sm"
                className="flex-1"
              >
                <Crown className="mr-2 h-4 w-4" />
                Admin (#1)
              </Button>
            </div>
            <div className="mt-3 p-2 bg-muted rounded-md text-center">
              <p className="text-sm">
                Logado como: <Badge>{currentUser === "guest" ? "Não autenticado" : currentUser}</Badge>
              </p>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="vulnerable" className="w-full" onValueChange={(v) => setIsProtected(v === "protected")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="vulnerable">🔴 Sistema Vulnerável</TabsTrigger>
            <TabsTrigger value="protected">🛡️ Sistema Protegido</TabsTrigger>
          </TabsList>

          <TabsContent value="vulnerable" className="space-y-4">
            <Card className="bg-destructive/10 border-destructive/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Unlock className="h-5 w-5 text-destructive" />
                  Painel Administrativo (SEM Verificação)
                </CardTitle>
                <CardDescription>
                  Esta rota /admin não verifica permissões no backend
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Vulnerável!</strong> Qualquer pessoa pode acessar esta área, 
                    mesmo sem autenticação ou permissões adequadas.
                  </AlertDescription>
                </Alert>

                <Button
                  onClick={() => {
                    const hasAccess = accessAdminVulnerable();
                    if (hasAccess) {
                      // Mostrar conteúdo admin
                    }
                  }}
                  variant="destructive"
                  className="w-full"
                >
                  <ShieldAlert className="mr-2 h-4 w-4" />
                  Acessar Área Administrativa
                </Button>

                <div className="bg-muted p-4 rounded-md">
                  <h4 className="font-semibold text-sm mb-2">Código Vulnerável (Backend):</h4>
                  <pre className="text-xs bg-black text-green-400 p-3 rounded overflow-x-auto">
{`// ❌ SEM verificação de permissão
app.get('/admin', (req, res) => {
  // Nenhuma validação de role/permissão!
  return res.json({
    users: getAllUsers(),
    settings: getAdminSettings()
  });
});`}
                  </pre>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-destructive/10 border-destructive/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Eye className="h-4 w-4 text-destructive" />
                  Acesso a Dados de Outros Usuários (IDOR)
                </CardTitle>
                <CardDescription>
                  Insecure Direct Object Reference - acessar dados manipulando IDs
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm">
                  Tente acessar dados de diferentes usuários apenas mudando o ID na URL:
                </p>
                
                <div className="space-y-2">
                  <Button
                    onClick={() => accessUserData(123, true)}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start font-mono text-xs"
                  >
                    GET /api/users/123/data
                  </Button>
                  <Button
                    onClick={() => accessUserData(456, true)}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start font-mono text-xs"
                  >
                    GET /api/users/456/data (Outro usuário!)
                  </Button>
                  <Button
                    onClick={() => accessUserData(1, true)}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start font-mono text-xs"
                  >
                    GET /api/users/1/data (Admin!)
                  </Button>
                </div>

                <div className="bg-muted p-4 rounded-md mt-3">
                  <h4 className="font-semibold text-sm mb-2">Código Vulnerável (Backend):</h4>
                  <pre className="text-xs bg-black text-green-400 p-3 rounded overflow-x-auto">
{`// ❌ Não verifica se o usuário tem permissão
app.get('/api/users/:id/data', (req, res) => {
  const userId = req.params.id;
  const userData = getUserData(userId);
  return res.json(userData); // 🚨 Retorna QUALQUER dado!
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
                  Painel Administrativo (COM Verificação)
                </CardTitle>
                <CardDescription>
                  Esta rota valida role e permissões no backend
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert className="border-green-500 bg-green-100 dark:bg-green-900">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertDescription>
                    <strong>Protegido!</strong> O backend verifica a role do usuário 
                    antes de permitir acesso aos recursos administrativos.
                  </AlertDescription>
                </Alert>

                <Button
                  onClick={() => {
                    const hasAccess = accessAdminProtected();
                    if (hasAccess) {
                      // Mostrar conteúdo admin apenas se for admin
                    }
                  }}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <Lock className="mr-2 h-4 w-4" />
                  Acessar Área Administrativa
                </Button>

                {currentUser !== "admin" && (
                  <p className="text-sm text-muted-foreground">
                    💡 Faça login como "Admin" para ter acesso
                  </p>
                )}

                <div className="bg-muted p-4 rounded-md">
                  <h4 className="font-semibold text-sm mb-2">Código Seguro (Backend):</h4>
                  <pre className="text-xs bg-black text-green-400 p-3 rounded overflow-x-auto">
{`// ✅ COM verificação de permissão
app.get('/admin', authMiddleware, (req, res) => {
  // Verifica se está autenticado
  if (!req.user) {
    return res.status(401).json({ error: 'Não autenticado' });
  }
  
  // Verifica se tem role de admin
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Sem permissão' });
  }
  
  return res.json({
    users: getAllUsers(),
    settings: getAdminSettings()
  });
});`}
                  </pre>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-green-50 dark:bg-green-950 border-green-500/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  Acesso a Dados (COM Validação)
                </CardTitle>
                <CardDescription>
                  Verifica se o usuário tem permissão para acessar os dados
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm">
                  Agora o backend valida se você tem permissão para acessar os dados:
                </p>
                
                <div className="space-y-2">
                  <Button
                    onClick={() => accessUserData(123, false)}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start font-mono text-xs"
                  >
                    GET /api/users/123/data {currentUser === "user" && "(Seus dados)"}
                  </Button>
                  <Button
                    onClick={() => accessUserData(456, false)}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start font-mono text-xs"
                  >
                    GET /api/users/456/data (Outro usuário)
                  </Button>
                  <Button
                    onClick={() => accessUserData(1, false)}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start font-mono text-xs"
                  >
                    GET /api/users/1/data (Admin)
                  </Button>
                </div>

                <div className="bg-muted p-4 rounded-md mt-3">
                  <h4 className="font-semibold text-sm mb-2">Código Seguro (Backend):</h4>
                  <pre className="text-xs bg-black text-green-400 p-3 rounded overflow-x-auto">
{`// ✅ Verifica permissão antes de retornar dados
app.get('/api/users/:id/data', authMiddleware, (req, res) => {
  const userId = req.params.id;
  const currentUserId = req.user.id;
  const userRole = req.user.role;
  
  // Apenas admin ou o próprio usuário pode acessar
  if (userRole !== 'admin' && currentUserId !== userId) {
    return res.status(403).json({ 
      error: 'Sem permissão para acessar estes dados' 
    });
  }
  
  const userData = getUserData(userId);
  return res.json(userData);
});`}
                  </pre>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Log de Acessos */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle className="text-sm">Log de Tentativas de Acesso</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1 max-h-64 overflow-y-auto">
              {accessLogs.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhuma tentativa de acesso registrada</p>
              ) : (
                accessLogs.map((log, index) => (
                  <div 
                    key={index} 
                    className={`text-xs p-2 rounded ${
                      log.result === 'warning' ? 'bg-destructive/10 text-destructive' :
                      log.result === 'denied' ? 'bg-amber-500/10 text-amber-600' :
                      log.result === 'success' ? 'bg-green-500/10 text-green-600' :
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

        {/* Exemplos de Vulnerabilidades */}
        <Card className="bg-muted">
          <CardHeader>
            <CardTitle className="text-sm">Exemplos Comuns de Broken Access Control</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div className="flex gap-2">
                <Badge variant="destructive">1</Badge>
                <div>
                  <p className="font-semibold">Acesso direto por URL</p>
                  <p className="text-muted-foreground text-xs">Acessar /admin sem verificar role</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Badge variant="destructive">2</Badge>
                <div>
                  <p className="font-semibold">IDOR (Insecure Direct Object Reference)</p>
                  <p className="text-muted-foreground text-xs">Mudar ID na URL para ver dados de outros: /user/456/orders</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Badge variant="destructive">3</Badge>
                <div>
                  <p className="font-semibold">Verificação apenas no Frontend</p>
                  <p className="text-muted-foreground text-xs">Ocultar botão admin no UI, mas rota backend sem proteção</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Badge variant="destructive">4</Badge>
                <div>
                  <p className="font-semibold">Escalação de Privilégios</p>
                  <p className="text-muted-foreground text-xs">Manipular parâmetros para mudar role: POST {`{"userId": 123, "role": "admin"}`}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DemoBox>
  );

  return (
    <ActivityTemplate
      title="Controle de Acesso Quebrado"
      subtitle="Aprenda sobre falhas de autorização que permitem acesso não autorizado a recursos"
      difficulty="Médio"
      explanation="Broken Access Control (Controle de Acesso Quebrado) ocorre quando uma aplicação não verifica adequadamente se um usuário tem permissão para acessar determinados recursos ou executar certas ações. Isso pode permitir que usuários não autenticados acessem áreas administrativas, ou que usuários comuns visualizem/modifiquem dados de outros usuários. A vulnerabilidade surge quando há verificação apenas no frontend (facilmente contornável), quando não há validação de propriedade de recursos (IDOR), ou quando roles e permissões não são verificadas no backend. É uma das vulnerabilidades mais críticas e comuns, estando no topo da lista OWASP Top 10."
      demoComponent={demoComponent}
      attackSteps={[
        {
          number: 1,
          title: "Identificação de Recursos Protegidos",
          description: "O atacante explora a aplicação para encontrar URLs ou APIs que deveriam ser restritas, como /admin, /dashboard, /api/users, analisando código JavaScript, robots.txt ou simplesmente tentando URLs comuns."
        },
        {
          number: 2,
          title: "Tentativa de Acesso Direto",
          description: "O atacante tenta acessar diretamente essas URLs sem autenticação ou com uma conta de baixo privilégio, esperando que o backend não valide adequadamente as permissões."
        },
        {
          number: 3,
          title: "Manipulação de Parâmetros (IDOR)",
          description: "O atacante modifica IDs em URLs ou requisições para acessar dados de outros usuários. Por exemplo, muda /api/users/123/orders para /api/users/456/orders para ver pedidos de outro usuário."
        },
        {
          number: 4,
          title: "Exploração de Métodos HTTP",
          description: "Mesmo se GET estiver protegido, o atacante tenta outros métodos HTTP (POST, PUT, DELETE) que podem não ter as mesmas verificações de autorização implementadas."
        },
        {
          number: 5,
          title: "Escalação de Privilégios",
          description: "Com acesso obtido, o atacante tenta elevar privilégios modificando parâmetros de requisição para mudar sua própria role, acessar configurações do sistema ou criar novos usuários admin."
        }
      ]}
      preventionMeasures={[
        {
          title: "Verificação de Sessão em Todas as Rotas",
          description: "Implemente middleware de autenticação que verifica se o usuário está logado ANTES de processar qualquer requisição a rotas protegidas. Use req.user ou req.session para validar."
        },
        {
          title: "Autorização Baseada em Roles (RBAC)",
          description: "Implemente Role-Based Access Control no backend. Cada rota deve verificar se o usuário tem a role necessária (admin, user, guest). Use decorators ou middlewares como requireRole('admin')."
        },
        {
          title: "Validar Propriedade de Recursos",
          description: "Antes de retornar ou modificar dados, verifique se o recurso pertence ao usuário atual. Ex: if (order.userId !== currentUser.id && !isAdmin) return 403. Nunca confie apenas no ID enviado pelo cliente."
        },
        {
          title: "Princípio do Menor Privilégio",
          description: "Dê aos usuários apenas as permissões mínimas necessárias. Use permissões granulares (read, write, delete) em vez de apenas roles amplas. Implemente attribute-based access control (ABAC) quando necessário."
        },
        {
          title: "Deny by Default",
          description: "Configure o sistema para negar acesso por padrão e permitir apenas explicitamente. Nunca assuma que algo é público - exija autenticação e autorização até que seja marcado como público."
        },
        {
          title: "Validação no Backend, Nunca Apenas Frontend",
          description: "NUNCA confie apenas em ocultar botões ou rotas no frontend. Toda verificação de permissão DEVE acontecer no backend, pois frontend pode ser facilmente manipulado."
        },
        {
          title: "Rate Limiting em Endpoints Sensíveis",
          description: "Implemente rate limiting em APIs administrativas e endpoints que retornam dados sensíveis para dificultar enumeração de IDs e ataques automatizados."
        },
        {
          title: "Logging e Auditoria",
          description: "Registre todas as tentativas de acesso a recursos protegidos, especialmente falhas. Monitore padrões suspeitos como múltiplas tentativas de acesso negado ou enumeração de IDs."
        }
      ]}
    />
  );
};

export default BrokenAccessControl;
