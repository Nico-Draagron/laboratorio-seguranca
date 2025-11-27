import { ActivityTemplate } from "@/components/ActivityTemplate";
import { DemoBox } from "@/components/DemoBox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { AlertCircle, CheckCircle, Shield, Code, Database, Lock, Unlock, Terminal } from "lucide-react";

const SQLILoginBypass = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginResult, setLoginResult] = useState<"success" | "failed" | null>(null);
  const [sqlQuery, setSqlQuery] = useState("");
  const [isProtected, setIsProtected] = useState(false);

  const handleVulnerableLogin = () => {
    // VULNERÁVEL: Construção de query SQL com concatenação de strings
    const vulnerableQuery = `SELECT * FROM users WHERE username='${username}' AND password='${password}'`;
    setSqlQuery(vulnerableQuery);

    // Simula SQL Injection: se a senha contém padrões de bypass
    const isSqlInjection = password.includes("'") && password.toLowerCase().includes("or");
    
    if (isSqlInjection) {
      setLoginResult("success");
    } else if (username === "admin" && password === "admin123") {
      setLoginResult("success");
    } else {
      setLoginResult("failed");
    }
  };

  const handleSecureLogin = () => {
    // SEGURO: Prepared statements (simulado no frontend)
    const secureQuery = `SELECT * FROM users WHERE username=? AND password=?`;
    setSqlQuery(secureQuery + `\n-- Parâmetros: ['${username}', '${password}']`);

    // Com prepared statements, caracteres especiais são escapados
    // O payload ' OR '1'='1 é tratado como string literal, não como código SQL
    if (username === "admin" && password === "admin123") {
      setLoginResult("success");
    } else {
      setLoginResult("failed");
    }
  };

  const resetForm = () => {
    setUsername("");
    setPassword("");
    setLoginResult(null);
    setSqlQuery("");
  };

  const examplePayloads = [
    { payload: "' OR '1'='1", description: "Bypass clássico - sempre verdadeiro" },
    { payload: "' OR 1=1--", description: "Comentário SQL para ignorar resto da query" },
    { payload: "admin' --", description: "Comenta verificação de senha" },
    { payload: "' OR 'a'='a", description: "Condição sempre verdadeira alternativa" },
    { payload: "' UNION SELECT * FROM users--", description: "Union-based injection" }
  ];

  const demoComponent = (
    <DemoBox 
      title="SQL Injection - Login Bypass"
      description="Compare como a mesma entrada se comporta em sistemas vulneráveis vs. protegidos"
    >
      <div className="space-y-4">
        <Tabs defaultValue="vulnerable" className="w-full" onValueChange={(v) => setIsProtected(v === "protected")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="vulnerable">🔴 Login Vulnerável</TabsTrigger>
            <TabsTrigger value="protected">🛡️ Login Protegido</TabsTrigger>
          </TabsList>

          <TabsContent value="vulnerable" className="space-y-4">
            <Card className="bg-destructive/10 border-destructive/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Unlock className="h-5 w-5 text-destructive" />
                  Sistema de Login (Concatenação de Strings)
                </CardTitle>
                <CardDescription>
                  Este sistema concatena diretamente as entradas do usuário na query SQL
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Vulnerável a SQL Injection!</strong> Inputs não são sanitizados ou parametrizados.
                  </AlertDescription>
                </Alert>

                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Usuário</label>
                    <Input
                      type="text"
                      placeholder="Digite o usuário (ex: admin)"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Senha</label>
                    <Input
                      type="text"
                      placeholder="Digite a senha ou payload SQL"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  <Button 
                    onClick={handleVulnerableLogin} 
                    variant="destructive" 
                    className="w-full"
                  >
                    <Unlock className="mr-2 h-4 w-4" />
                    Fazer Login (Vulnerável)
                  </Button>
                </div>

                {/* Visualização da Query SQL Gerada */}
                {sqlQuery && (
                  <Card className="bg-card mb-4">
                    <CardHeader>
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Database className="h-4 w-4" />
                        Consulta SQL Gerada
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <p className="text-xs text-muted-foreground mb-2">Consulta realizada no banco de dados:</p>
                        <div className="p-3 bg-black text-green-400 rounded font-mono text-xs break-all">
                          {sqlQuery}
                        </div>
                      </div>
                      {loginResult === "success" && (
                        <Alert className={isProtected ? "border-green-500 bg-green-50 dark:bg-green-950" : "border-destructive bg-destructive/10"}>
                          <CheckCircle className={`h-4 w-4 ${isProtected ? 'text-green-600' : 'text-destructive'}`} />
                          <AlertDescription>
                            <p className="text-sm font-semibold">✅ Login bem-sucedido!</p>
                            {!isProtected && password.includes("'") && (
                              <p className="text-xs mt-1">
                                🚨 <strong>SQL Injection detectada!</strong> O payload malicioso modificou a lógica da consulta, permitindo ignorar a autenticação sem credenciais válidas.
                              </p>
                            )}
                            {isProtected && (
                              <p className="text-xs mt-1">
                                ✅ Login realizado com credenciais válidas. Prepared statements protegeram contra injection.
                              </p>
                            )}
                          </AlertDescription>
                        </Alert>
                      )}
                      {loginResult === "failed" && (
                        <Alert variant="destructive">
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription>
                            <p className="text-sm font-semibold">❌ Login falhou</p>
                            <p className="text-xs mt-1">
                              {isProtected 
                                ? "Credenciais inválidas. Prepared statements bloquearam tentativa de SQL Injection."
                                : "Credenciais incorretas."
                              }
                            </p>
                          </AlertDescription>
                        </Alert>
                      )}
                    </CardContent>
                  </Card>
                )}
                <div className="bg-muted p-4 rounded-md">
                  <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                    <Code className="h-4 w-4" />
                    Código Backend Vulnerável:
                  </h4>
                  <pre className="text-xs bg-black text-green-400 p-3 rounded overflow-x-auto">
{`// ❌ VULNERÁVEL - Concatenação de strings
const username = req.body.username;
const password = req.body.password;

const query = "SELECT * FROM users WHERE " +
              "username='" + username + "' AND " +
              "password='" + password + "'";

db.query(query, (err, results) => {
  if (results.length > 0) {
    // Login bem-sucedido
  }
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
                  Sistema de Login (Prepared Statements)
                </CardTitle>
                <CardDescription>
                  Este sistema usa prepared statements para prevenir SQL Injection
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert className="border-green-500 bg-green-100 dark:bg-green-900">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription>
                    <strong>Protegido!</strong> Prepared statements garantem que inputs sejam tratados como dados, não como código SQL.
                  </AlertDescription>
                </Alert>

                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Usuário</label>
                    <Input
                      type="text"
                      placeholder="Digite o usuário (ex: admin)"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Senha</label>
                    <Input
                      type="text"
                      placeholder="Digite a senha"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  <Button 
                    onClick={handleSecureLogin} 
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    <Lock className="mr-2 h-4 w-4" />
                    Fazer Login (Seguro)
                  </Button>
                </div>

                <div className="bg-muted p-4 rounded-md">
                  <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    Código Backend Seguro:
                  </h4>
                  <pre className="text-xs bg-black text-green-400 p-3 rounded overflow-x-auto">
{`// ✅ SEGURO - Prepared Statements
const username = req.body.username;
const password = req.body.password;

const query = "SELECT * FROM users WHERE " +
              "username=? AND password=?";

db.query(query, [username, password], (err, results) => {
  if (results.length > 0) {
    // Login bem-sucedido
  }
});

// Alternativa com Parameterized Query (PostgreSQL)
const query = "SELECT * FROM users WHERE " +
              "username=$1 AND password=$2";
db.query(query, [username, password]);`}
                  </pre>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Visualização da Query SQL */}
        {sqlQuery && (
          <Card className="bg-card">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Database className="h-4 w-4" />
                Query SQL Gerada
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground mb-2">Query executada no banco de dados:</p>
                <div className="p-3 bg-black text-green-400 rounded font-mono text-xs break-all">
                  {sqlQuery}
                </div>
              </div>

              {loginResult === "success" && (
                <Alert className={isProtected ? "border-green-500 bg-green-50 dark:bg-green-950" : "border-destructive bg-destructive/10"}>
                  <CheckCircle className={`h-4 w-4 ${isProtected ? 'text-green-600' : 'text-destructive'}`} />
                  <AlertDescription>
                    <p className="text-sm font-semibold">✅ Login bem-sucedido!</p>
                    {!isProtected && password.includes("'") && (
                      <p className="text-xs mt-1">
                        🚨 <strong>SQL Injection detectado!</strong> O payload malicioso modificou a lógica da query, 
                        permitindo bypass da autenticação sem credenciais válidas.
                      </p>
                    )}
                    {isProtected && (
                      <p className="text-xs mt-1">
                        ✅ Login realizado com credenciais válidas. Prepared statements protegeram contra injection.
                      </p>
                    )}
                  </AlertDescription>
                </Alert>
              )}

              {loginResult === "failed" && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <p className="text-sm font-semibold">❌ Login falhou</p>
                    <p className="text-xs mt-1">
                      {isProtected 
                        ? "Credenciais inválidas. Prepared statements bloquearam tentativa de SQL Injection."
                        : "Credenciais incorretas."
                      }
                    </p>
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        )}

        {/* Payloads de Exemplo */}
        <Card className="bg-muted">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Terminal className="h-4 w-4" />
              Payloads de SQL Injection para Testar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground mb-2">
                💡 Clique em um payload para testar no campo senha:
              </p>
              {examplePayloads.map((item, index) => (
                <button
                  key={index}
                  onClick={() => setPassword(item.payload)}
                  className="w-full text-left p-2 rounded-md bg-background hover:bg-accent/50 transition-colors"
                >
                  <code className="text-xs font-mono block text-destructive">{item.payload}</code>
                  <p className="text-xs text-muted-foreground mt-1">{item.description}</p>
                </button>
              ))}
              <div className="mt-3 p-2 bg-secondary/20 rounded-md">
                <p className="text-xs">
                  <strong>Credenciais válidas:</strong> <code className="bg-background px-2 py-0.5 rounded">admin / admin123</code>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Button onClick={resetForm} variant="outline" size="sm" className="w-full">
          Resetar Formulário
        </Button>

        {/* Explicação Visual */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle className="text-sm">Como o Ataque Funciona</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="bg-muted p-3 rounded-md">
              <p className="font-semibold mb-2">1️⃣ Query Normal (Sem Ataque):</p>
              <code className="text-xs block bg-black text-green-400 p-2 rounded">
                SELECT * FROM users WHERE username='admin' AND password='admin123';
              </code>
              <p className="text-xs text-muted-foreground mt-1">✅ Retorna usuário apenas se credenciais corretas</p>
            </div>

            <div className="bg-destructive/10 p-3 rounded-md">
              <p className="font-semibold mb-2">2️⃣ Query com SQL Injection:</p>
              <code className="text-xs block bg-black text-green-400 p-2 rounded break-all">
                SELECT * FROM users WHERE username='admin' AND password='' OR '1'='1';
              </code>
              <p className="text-xs text-muted-foreground mt-1">
                🚨 O payload fecha a string de senha com <code>'</code>, adiciona <code>OR '1'='1'</code> 
                que é sempre verdadeiro, fazendo a query retornar todos os usuários!
              </p>
            </div>

            <div className="bg-destructive/10 p-3 rounded-md">
              <p className="font-semibold mb-2">3️⃣ Outro Exemplo com Comentário:</p>
              <code className="text-xs block bg-black text-green-400 p-2 rounded break-all">
                SELECT * FROM users WHERE username='admin' --' AND password='xxx';
              </code>
              <p className="text-xs text-muted-foreground mt-1">
                🚨 O <code>--</code> comenta o resto da query, eliminando a verificação de senha completamente!
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </DemoBox>
  );

  const attackSteps = [
    {
      number: 1,
      title: "Identificar entrada vulnerável",
      description: "O atacante identifica um formulário de login que não valida ou sanitiza adequadamente as entradas do usuário."
    },
    {
      number: 2,
      title: "Testar com caracteres especiais",
      description: "O atacante testa inserindo aspas simples (') no campo de senha para verificar se gera erros SQL ou comportamento inesperado."
    },
    {
      number: 3,
      title: "Construir payload de bypass",
      description: "Usando conhecimento de SQL, o atacante constrói um payload que sempre retorna verdadeiro, como ' OR '1'='1, encerrando a string original e adicionando uma condição sempre verdadeira."
    },
    {
      number: 4,
      title: "Executar o bypass",
      description: "Quando o servidor concatena o input diretamente na query SQL, a condição OR '1'='1' faz com que a query sempre retorne registros, permitindo acesso não autorizado ao sistema."
    }
  ];

  const preventionMeasures = [
    {
      title: "Prepared Statements (ESSENCIAL)",
      description: "Use prepared statements com placeholders (?, $1, etc). O banco separa código SQL de dados, garantindo que inputs sejam sempre tratados como valores literais, nunca como comandos. Funciona em MySQL, PostgreSQL, SQLite, etc."
    },
    {
      title: "Parameterized Queries",
      description: "Utilize queries parametrizadas onde valores são passados como array separado: db.query('SELECT * FROM users WHERE id=?', [userId]). Framework SQL automaticamente escapa caracteres especiais."
    },
    {
      title: "ORMs (Object-Relational Mapping)",
      description: "Use ORMs modernos como Prisma, TypeORM, Sequelize (Node.js), SQLAlchemy (Python) ou Entity Framework (.NET). Eles abstraem SQL e implementam proteções automáticas contra injection."
    },
    {
      title: "Validação e Sanitização de Entrada",
      description: "Valide rigorosamente tipo, formato e tamanho de inputs. Use whitelist de caracteres permitidos. Rejeite entradas com caracteres SQL perigosos (', \", ;, --, /*, etc) quando possível."
    },
    {
      title: "Escapar Caracteres Especiais",
      description: "Se concatenação for absolutamente necessária (não recomendado), use funções de escape do framework: mysql.escape(), pg.escapeLiteral(). Mas prepared statements são sempre preferíveis."
    },
    {
      title: "Princípio do Menor Privilégio",
      description: "Configure conta de banco com permissões mínimas necessárias. Aplicação web deve usar usuário com acesso apenas a tabelas específicas, sem DROP, CREATE ou privilégios de admin."
    },
    {
      title: "WAF (Web Application Firewall)",
      description: "Implemente WAF como ModSecurity ou Cloudflare WAF para detectar e bloquear tentativas de SQL Injection baseadas em padrões conhecidos antes de chegarem à aplicação."
    },
    {
      title: "Monitoramento e Detecção de Intrusão",
      description: "Monitore logs de queries SQL em busca de padrões suspeitos (UNION, OR 1=1, --, etc). Configure alertas para tentativas de injection e implemente rate limiting."
    }
  ];

  return (
    <ActivityTemplate
      title="SQL Injection"
      subtitle="Login Bypass via SQL Injection"
      difficulty="Médio"
      explanation="SQL Injection é uma das vulnerabilidades mais críticas e antigas da web. Ela ocorre quando uma aplicação concatena dados fornecidos pelo usuário diretamente em queries SQL sem validação ou sanitização adequadas. No contexto de login bypass, um atacante pode manipular a lógica da query de autenticação inserindo código SQL malicioso no campo de usuário ou senha. Por exemplo, ao inserir ' OR '1'='1 no campo senha, o atacante fecha a string original e adiciona uma condição que sempre é verdadeira (1=1), fazendo com que a query retorne todos os usuários e conceda acesso indevido. Esta técnica pode expor dados sensíveis, permitir modificação de registros, ou até mesmo executar comandos no sistema operacional em casos extremos."
      demoComponent={demoComponent}
      attackSteps={attackSteps}
      preventionMeasures={preventionMeasures}
    />
  );
};

export default SQLILoginBypass;
