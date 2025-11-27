import { ActivityTemplate } from "@/components/ActivityTemplate";
import { DemoBox } from "@/components/DemoBox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { AlertTriangle, ShieldCheck, Code, Eye } from "lucide-react";

const ReflectedXSS = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [result, setResult] = useState("");
  const [sanitizedResult, setSanitizedResult] = useState("");
  const [showWarning, setShowWarning] = useState(false);

  // Função para detectar possíveis payloads XSS
  const detectXSS = (input: string): boolean => {
    const xssPatterns = [
      /<script/i,
      /javascript:/i,
      /onerror=/i,
      /onload=/i,
      /<img/i,
      /<svg/i,
      /<iframe/i
    ];
    return xssPatterns.some(pattern => pattern.test(input));
  };

  // Sanitização básica (escape HTML)
  const sanitizeHTML = (input: string): string => {
    return input
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  };

  const handleVulnerableSearch = () => {
    // VULNERÁVEL: Renderiza HTML sem sanitização
    setResult(`<div><strong>Você buscou por:</strong> ${searchTerm}</div>`);
    setShowWarning(detectXSS(searchTerm));
  };

  const handleSecureSearch = () => {
    // SEGURO: Sanitiza antes de renderizar
    const sanitized = sanitizeHTML(searchTerm);
    setSanitizedResult(`<div><strong>Você buscou por:</strong> ${sanitized}</div>`);
  };

  const examplePayloads = [
    { 
      payload: "<script>alert('XSS')</script>", 
      description: "Script básico - executa JavaScript" 
    },
    { 
      payload: "<img src=x onerror=alert('XSS')>", 
      description: "Imagem com evento onerror" 
    },
    { 
      payload: "<svg onload=alert('XSS')>", 
      description: "SVG com evento onload" 
    },
    { 
      payload: "<iframe src='javascript:alert(\"XSS\")'></iframe>", 
      description: "Iframe com protocolo javascript" 
    },
    { 
      payload: "<body onload=alert('XSS')>", 
      description: "Body com evento onload" 
    }
  ];

  const demoComponent = (
    <DemoBox 
      title="Simulador de Reflected XSS"
      description="Compare como a mesma entrada se comporta com e sem sanitização"
    >
      <div className="space-y-4">
        <Tabs defaultValue="vulnerable" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="vulnerable">🔴 Busca Vulnerável</TabsTrigger>
            <TabsTrigger value="secure">🛡️ Busca Segura</TabsTrigger>
          </TabsList>

          <TabsContent value="vulnerable" className="space-y-4">
            <Card className="bg-destructive/10 border-destructive/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                  Campo de Busca SEM Sanitização
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Atenção!</strong> Este campo NÃO sanitiza entradas. 
                    Código HTML/JavaScript será executado diretamente no navegador.
                  </AlertDescription>
                </Alert>

                <div className="flex gap-2">
                  <Input
                    type="text"
                    placeholder="Digite sua busca aqui..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1"
                  />
                  <Button 
                    onClick={handleVulnerableSearch} 
                    variant="destructive"
                  >
                    Buscar
                  </Button>
                </div>

                {result && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      <span className="text-sm font-semibold">Resultado Renderizado:</span>
                    </div>
                    <div 
                      className="p-4 bg-card border-2 border-destructive rounded-lg"
                      dangerouslySetInnerHTML={{ __html: result }}
                    />
                    {showWarning && (
                      <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                          🚨 <strong>Payload XSS detectado!</strong> O código malicioso pode ter sido executado. 
                          Em um cenário real, isso poderia roubar cookies, sessões ou executar ações maliciosas.
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                )}

                <div className="bg-muted p-4 rounded-md">
                  <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                    <Code className="h-4 w-4" />
                    Código Backend Vulnerável:
                  </h4>
                  <pre className="text-xs bg-black text-green-400 p-3 rounded overflow-x-auto">
{`// ❌ VULNERÁVEL - Sem sanitização
app.get('/search', (req, res) => {
  const query = req.query.q;
  
  // Reflete diretamente na página
  res.send(\`
    <h1>Resultados para: \${query}</h1>
    <p>Você buscou por: \${query}</p>
  \`);
});`}
                  </pre>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="secure" className="space-y-4">
            <Card className="bg-green-50 dark:bg-green-950 border-green-500/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <ShieldCheck className="h-4 w-4 text-green-600" />
                  Campo de Busca COM Sanitização
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert className="border-green-500 bg-green-100 dark:bg-green-900">
                  <ShieldCheck className="h-4 w-4 text-green-600" />
                  <AlertDescription>
                    <strong>Protegido!</strong> Este campo sanitiza todas as entradas, 
                    convertendo caracteres HTML em entidades seguras.
                  </AlertDescription>
                </Alert>

                <div className="flex gap-2">
                  <Input
                    type="text"
                    placeholder="Digite sua busca aqui..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1"
                  />
                  <Button 
                    onClick={handleSecureSearch}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Buscar
                  </Button>
                </div>

                {sanitizedResult && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      <span className="text-sm font-semibold">Resultado Renderizado (Seguro):</span>
                    </div>
                    <div 
                      className="p-4 bg-card border-2 border-green-500 rounded-lg"
                      dangerouslySetInnerHTML={{ __html: sanitizedResult }}
                    />
                    <p className="text-xs text-green-600">
                      ✅ Tags HTML foram convertidas em texto seguro. Nenhum script foi executado.
                    </p>
                  </div>
                )}

                <div className="bg-muted p-4 rounded-md">
                  <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4" />
                    Código Backend Seguro:
                  </h4>
                  <pre className="text-xs bg-black text-green-400 p-3 rounded overflow-x-auto">
{`// ✅ SEGURO - Com sanitização
const escapeHTML = (str) => {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
};

app.get('/search', (req, res) => {
  const query = escapeHTML(req.query.q);
  
  res.send(\`
    <h1>Resultados para: \${query}</h1>
    <p>Você buscou por: \${query}</p>
  \`);
});`}
                  </pre>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Payloads de Exemplo */}
        <Card className="bg-muted">
          <CardHeader>
            <CardTitle className="text-sm">Payloads XSS para Testar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground mb-2">
                💡 Clique em um payload para testar:
              </p>
              {examplePayloads.map((item, index) => (
                <button
                  key={index}
                  onClick={() => setSearchTerm(item.payload)}
                  className="w-full text-left p-2 rounded-md bg-background hover:bg-accent/50 transition-colors"
                >
                  <code className="text-xs font-mono block text-destructive break-all">
                    {item.payload}
                  </code>
                  <p className="text-xs text-muted-foreground mt-1">{item.description}</p>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Explicação Visual */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle className="text-sm">Como o Ataque Funciona</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="bg-muted p-3 rounded-md">
              <p className="font-semibold mb-2">1️⃣ URL Maliciosa:</p>
              <code className="text-xs block bg-black text-green-400 p-2 rounded break-all">
                https://site.com/search?q=&lt;script&gt;alert('XSS')&lt;/script&gt;
              </code>
            </div>

            <div className="bg-muted p-3 rounded-md">
              <p className="font-semibold mb-2">2️⃣ Servidor Reflete (sem sanitizar):</p>
              <code className="text-xs block bg-black text-green-400 p-2 rounded break-all">
                {`<div>Você buscou por: <script>alert('XSS')</script></div>`}
              </code>
            </div>

            <div className="bg-destructive/10 p-3 rounded-md">
              <p className="font-semibold mb-2">3️⃣ Browser Executa o Script:</p>
              <p className="text-xs text-muted-foreground">
                🚨 O navegador interpreta o <code>&lt;script&gt;</code> como código válido e executa, 
                permitindo ao atacante roubar cookies, capturar dados ou redirecionar o usuário.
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
      title: "Identificar entrada não sanitizada",
      description: "O atacante encontra um campo de entrada (busca, comentário, etc.) que reflete o conteúdo diretamente na página sem validação."
    },
    {
      number: 2,
      title: "Criar payload malicioso",
      description: "O atacante elabora um código JavaScript malicioso, geralmente envolvido em tags HTML como <script> ou event handlers."
    },
    {
      number: 3,
      title: "Injetar o código",
      description: "O payload é inserido no campo vulnerável, seja diretamente ou através de uma URL manipulada."
    },
    {
      number: 4,
      title: "Explorar a execução",
      description: "Quando a página reflete o input sem sanitização, o código malicioso é executado no navegador da vítima."
    }
  ];

  const preventionMeasures = [
    {
      title: "Escape de HTML (ESSENCIAL)",
      description: "Converta caracteres especiais HTML (<, >, &, \", ') em suas entidades HTML correspondentes (&lt;, &gt;, &amp;, &quot;, &#x27;) antes de renderizar. Use funções nativas como textContent ou libraries específicas."
    },
    {
      title: "Sanitização com DOMPurify",
      description: "Use bibliotecas como DOMPurify para remover código malicioso de HTML. Exemplo: DOMPurify.sanitize(userInput) remove scripts e eventos perigosos mantendo HTML seguro."
    },
    {
      title: "Content Security Policy (CSP)",
      description: "Implemente headers CSP para bloquear execução de scripts inline e permitir apenas scripts de origens confiáveis. Exemplo: Content-Security-Policy: default-src 'self'; script-src 'self' https://trusted.cdn.com"
    },
    {
      title: "Validação de Entrada",
      description: "Implemente validação rigorosa no backend. Use whitelist de caracteres permitidos ao invés de blacklist. Rejeite ou escape caracteres HTML perigosos (<, >, &, etc)."
    },
    {
      title: "Use Frameworks Seguros",
      description: "Frameworks modernos como React, Vue e Angular fazem escape automático de conteúdo por padrão. Evite usar dangerouslySetInnerHTML, v-html ou innerHTML direto."
    },
    {
      title: "HttpOnly e Secure Cookies",
      description: "Configure cookies de sessão com flags HttpOnly (inacessível via JavaScript) e Secure (apenas HTTPS) para mitigar roubo de sessão via XSS."
    },
    {
      title: "Validação no Backend",
      description: "NUNCA confie apenas em validação client-side. Sempre valide e sanitize dados no servidor antes de armazená-los ou refleti-los na resposta."
    },
    {
      title: "X-XSS-Protection Header",
      description: "Configure header X-XSS-Protection: 1; mode=block para ativar filtros XSS nativos do navegador (complementar, não substitui outras proteções)."
    }
  ];

  return (
    <ActivityTemplate
      title="Reflected XSS"
      subtitle="Cross-Site Scripting Refletido"
      difficulty="Fácil"
      explanation="Reflected XSS (Cross-Site Scripting Refletido) é uma vulnerabilidade onde código malicioso é injetado através de parâmetros de entrada (como URLs ou formulários) e é imediatamente 'refletido' de volta para o usuário sem sanitização adequada. Diferente do Stored XSS, o código não é armazenado no servidor - ele existe apenas na requisição/resposta. Essa vulnerabilidade permite que atacantes executem JavaScript arbitrário no navegador da vítima, potencialmente roubando cookies, sessões, ou realizando ações em nome do usuário."
      demoComponent={demoComponent}
      attackSteps={attackSteps}
      preventionMeasures={preventionMeasures}
    />
  );
};

export default ReflectedXSS;
