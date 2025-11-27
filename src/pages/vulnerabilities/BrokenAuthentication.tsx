import { useState, useEffect } from "react";
import { ActivityTemplate } from "@/components/ActivityTemplate";
import { DemoBox } from "@/components/DemoBox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  Lock, 
  Unlock, 
  AlertTriangle, 
  CheckCircle2, 
  Shield, 
  Loader2,
  Key,
  Clock,
  Zap,
  Eye,
  EyeOff,
  Target
} from "lucide-react";

interface LoginAttempt {
  username: string;
  password: string;
  success: boolean;
  timestamp: string;
}

interface PasswordStrength {
  score: number;
  feedback: string[];
  color: string;
  label: string;
}

const BrokenAuthentication = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  const [bruteForceAttempts, setBruteForceAttempts] = useState<LoginAttempt[]>([]);
  const [isBruteForcing, setIsBruteForcing] = useState(false);
  const [bruteForceProgress, setBruteForceProgress] = useState(0);
  const [accountLocked, setAccountLocked] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [rateLimitCounter, setRateLimitCounter] = useState(0);
  const [lastAttemptTime, setLastAttemptTime] = useState<number>(0);
  
  const [secureLoginSuccess, setSecureLoginSuccess] = useState(false);
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaToken, setMfaToken] = useState("");

  // Senhas fracas comuns para ataque de dicionário
  const commonPasswords = [
    "123456", "password", "12345678", "qwerty", "123456789",
    "12345", "1234", "111111", "1234567", "dragon",
    "123123", "baseball", "iloveyou", "trustno1", "1234567890",
    "sunshine", "master", "welcome", "shadow", "ashley",
    "football", "jesus", "michael", "ninja", "admin",
    "letmein", "monkey", "password1", "abc123"
  ];

  // Credenciais vulneráveis
  const vulnerableAccounts = [
    { username: "admin", password: "admin" },
    { username: "user", password: "123456" },
    { username: "test", password: "password" },
    { username: "root", password: "root" },
    { username: "guest", password: "guest" }
  ];

  // Credenciais seguras (requer MFA)
  const secureCredentials = {
    username: "admin",
    password: "S3nh@F0rt3!2024#Seg",
    mfaSecret: "123456" // Em produção seria TOTP real
  };

  // Avaliar força da senha
  const evaluatePasswordStrength = (pwd: string): PasswordStrength => {
    let score = 0;
    const feedback: string[] = [];

    if (pwd.length === 0) {
      return { score: 0, feedback: ["Digite uma senha"], color: "bg-gray-300", label: "Muito Fraca" };
    }

    // Comprimento
    if (pwd.length >= 8) score += 1;
    else feedback.push("Mínimo 8 caracteres");

    if (pwd.length >= 12) score += 1;
    else if (pwd.length >= 8) feedback.push("Recomendado: 12+ caracteres");

    // Complexidade
    if (/[a-z]/.test(pwd)) score += 1;
    else feedback.push("Adicione letras minúsculas");

    if (/[A-Z]/.test(pwd)) score += 1;
    else feedback.push("Adicione letras MAIÚSCULAS");

    if (/[0-9]/.test(pwd)) score += 1;
    else feedback.push("Adicione números");

    if (/[^a-zA-Z0-9]/.test(pwd)) score += 1;
    else feedback.push("Adicione caracteres especiais (!@#$%...)");

    // Penalidades
    if (commonPasswords.includes(pwd.toLowerCase())) {
      score = 0;
      feedback.unshift("⚠️ SENHA COMUM! Está em listas de dicionário");
    }

    if (/^[0-9]+$/.test(pwd)) {
      score = Math.min(score, 1);
      feedback.unshift("Somente números é muito fraco");
    }

    // Classificação
    if (score <= 1) return { score, feedback, color: "bg-red-500", label: "Muito Fraca" };
    if (score <= 2) return { score, feedback, color: "bg-orange-500", label: "Fraca" };
    if (score <= 4) return { score, feedback, color: "bg-yellow-500", label: "Média" };
    if (score <= 5) return { score, feedback, color: "bg-blue-500", label: "Forte" };
    return { score, feedback, color: "bg-green-500", label: "Muito Forte" };
  };

  const passwordStrength = evaluatePasswordStrength(password);

  // Simular ataque de força bruta
  const startBruteForceAttack = async () => {
    setIsBruteForcing(true);
    setBruteForceAttempts([]);
    setBruteForceProgress(0);

    for (let i = 0; i < commonPasswords.length; i++) {
      const testPassword = commonPasswords[i];
      const isMatch = vulnerableAccounts.some(
        acc => acc.username === username && acc.password === testPassword
      );

      const attempt: LoginAttempt = {
        username,
        password: testPassword,
        success: isMatch,
        timestamp: new Date().toLocaleTimeString()
      };

      setBruteForceAttempts(prev => [...prev, attempt]);
      setBruteForceProgress(((i + 1) / commonPasswords.length) * 100);

      // Simular delay de tentativa
      await new Promise(resolve => setTimeout(resolve, 100));

      if (isMatch) {
        setIsBruteForcing(false);
        break;
      }
    }

    setIsBruteForcing(false);
  };

  // Login vulnerável (sem rate limiting, sem MFA, sem política de senha)
  const handleVulnerableLogin = () => {
    const isValid = vulnerableAccounts.some(
      acc => acc.username === username && acc.password === password
    );

    const attempt: LoginAttempt = {
      username,
      password,
      success: isValid,
      timestamp: new Date().toLocaleTimeString()
    };

    setBruteForceAttempts(prev => [...prev, attempt]);

    if (isValid) {
      alert(`✅ Login bem-sucedido como ${username}!\n\n⚠️ Sistema VULNERÁVEL:\n- Sem rate limiting\n- Sem MFA\n- Permite senhas fracas`);
    }
  };

  // Login seguro (com rate limiting, MFA, política de senha forte)
  const handleSecureLogin = () => {
    // Rate limiting check
    const now = Date.now();
    if (now - lastAttemptTime < 2000) {
      setRateLimitCounter(prev => prev + 1);
      if (rateLimitCounter > 3) {
        alert("⏱️ Muitas tentativas! Aguarde alguns segundos.");
        return;
      }
    } else {
      setRateLimitCounter(0);
    }
    setLastAttemptTime(now);

    // Account lockout check
    if (accountLocked) {
      alert("🔒 Conta bloqueada após múltiplas tentativas falhas. Aguarde 5 minutos.");
      return;
    }

    // Validar credenciais
    if (username === secureCredentials.username && password === secureCredentials.password) {
      setFailedAttempts(0);
      setMfaRequired(true);
      // Gerar código MFA (em produção seria TOTP real)
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setMfaToken(code);
      alert(`📱 MFA Ativado!\n\nCódigo de autenticação: ${code}\n\n(Em produção: enviado para seu app autenticador)`);
    } else {
      setFailedAttempts(prev => prev + 1);
      
      if (failedAttempts + 1 >= 5) {
        setAccountLocked(true);
        setTimeout(() => {
          setAccountLocked(false);
          setFailedAttempts(0);
        }, 300000); // 5 minutos
        alert("🔒 Conta bloqueada após 5 tentativas falhas!\n\nTentativas de força bruta detectadas.");
      } else {
        alert(`❌ Credenciais inválidas!\n\nTentativas restantes: ${5 - (failedAttempts + 1)}`);
      }
    }
  };

  // Validar MFA
  const handleMfaVerification = () => {
    if (mfaCode === mfaToken || mfaCode === secureCredentials.mfaSecret) {
      setSecureLoginSuccess(true);
      setMfaRequired(false);
      alert(`✅ Login Seguro Bem-Sucedido!\n\n✓ Senha forte verificada\n✓ MFA confirmado\n✓ Rate limiting ativo\n✓ Tentativas de brute force bloqueadas`);
    } else {
      alert("❌ Código MFA inválido!");
    }
  };

  const demoComponent = (
    <DemoBox 
      title="Simulador de Autenticação Quebrada vs Segura"
      description="Compare sistemas com senhas fracas vs políticas de segurança robustas"
    >
      <div className="space-y-4">
        {/* Medidor de Força da Senha */}
        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Key className="h-4 w-4" />
              Analisador de Força da Senha
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Digite uma senha para testar..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {password && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Força da senha:</span>
                  <Badge className={passwordStrength.color}>
                    {passwordStrength.label}
                  </Badge>
                </div>
                <Progress value={(passwordStrength.score / 6) * 100} className="h-2" />
                {passwordStrength.feedback.length > 0 && (
                  <ul className="text-xs text-muted-foreground space-y-1">
                    {passwordStrength.feedback.map((item, idx) => (
                      <li key={idx}>• {item}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Tabs defaultValue="vulnerable" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="vulnerable">🔓 Sistema Vulnerável</TabsTrigger>
            <TabsTrigger value="secure">🛡️ Sistema Seguro</TabsTrigger>
          </TabsList>

          <TabsContent value="vulnerable" className="space-y-4">
            <Card className="bg-destructive/10 border-destructive/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Unlock className="h-5 w-5 text-destructive" />
                  Login Sem Proteção
                </CardTitle>
                <CardDescription>
                  Sistema com autenticação fraca e vulnerável a ataques
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Vulnerabilidades:</strong> Sem rate limiting, sem MFA, aceita senhas fracas, sem bloqueio de conta
                  </AlertDescription>
                </Alert>

                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium">Usuário:</label>
                    <Input
                      placeholder="Ex: admin, user, test, root"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium">Senha:</label>
                    <Input
                      type="password"
                      placeholder="Qualquer senha é aceita!"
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
                    Login Vulnerável
                  </Button>
                </div>

                <div className="pt-4 border-t space-y-3">
                  <h4 className="font-semibold text-sm flex items-center gap-2">
                    <Zap className="h-4 w-4 text-destructive" />
                    Ataque de Força Bruta / Dicionário
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Simula um ataque automatizado testando {commonPasswords.length} senhas comuns
                  </p>

                  {!isBruteForcing && (
                    <Button
                      onClick={startBruteForceAttack}
                      variant="outline"
                      className="w-full"
                      disabled={!username}
                    >
                      <Target className="mr-2 h-4 w-4" />
                      Iniciar Ataque de Dicionário
                    </Button>
                  )}

                  {isBruteForcing && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span className="text-sm">Testando senhas comuns...</span>
                      </div>
                      <Progress value={bruteForceProgress} className="h-2" />
                      <p className="text-xs text-muted-foreground">
                        {Math.round(bruteForceProgress)}% completo
                      </p>
                    </div>
                  )}

                  {bruteForceAttempts.length > 0 && (
                    <Card className="bg-muted max-h-48 overflow-y-auto">
                      <CardContent className="pt-4 space-y-1">
                        <h5 className="text-xs font-semibold mb-2">
                          Tentativas ({bruteForceAttempts.length}):
                        </h5>
                        {bruteForceAttempts.slice(-10).reverse().map((attempt, idx) => (
                          <div
                            key={idx}
                            className={`text-xs flex items-center justify-between p-2 rounded ${
                              attempt.success
                                ? 'bg-destructive/20 text-destructive font-semibold'
                                : 'bg-background'
                            }`}
                          >
                            <span className="font-mono">{attempt.password}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-muted-foreground">{attempt.timestamp}</span>
                              {attempt.success ? (
                                <CheckCircle2 className="h-3 w-3 text-destructive" />
                              ) : (
                                <AlertTriangle className="h-3 w-3 text-muted-foreground" />
                              )}
                            </div>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  )}
                </div>

                <div className="bg-muted p-4 rounded-md">
                  <h4 className="font-semibold text-sm mb-2">Contas Vulneráveis (para teste):</h4>
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    {vulnerableAccounts.map((acc, idx) => (
                      <div key={idx} className="bg-background p-2 rounded">
                        {acc.username} : {acc.password}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-muted p-4 rounded-md">
                  <h4 className="font-semibold text-sm mb-2">Código Vulnerável:</h4>
                  <pre className="text-xs bg-black text-green-400 p-3 rounded overflow-x-auto">
{`// ❌ VULNERÁVEL
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  // Sem validação de complexidade de senha
  // Sem rate limiting
  // Sem bloqueio de conta
  // Sem MFA
  
  const user = db.users.findOne({ 
    username, 
    password // Senha em texto plano!
  });
  
  if (user) {
    const token = jwt.sign({ id: user.id }, 'secret');
    res.json({ token });
  } else {
    res.status(401).json({ error: 'Invalid' });
  }
});`}
                  </pre>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="secure" className="space-y-4">
            <Card className="bg-green-50 dark:bg-green-950 border-green-500/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-green-600" />
                  Login Protegido com MFA
                </CardTitle>
                <CardDescription>
                  Sistema com múltiplas camadas de segurança
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert className="border-green-500 bg-green-100 dark:bg-green-900">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertDescription>
                    <strong>Proteções Ativas:</strong> Rate limiting, política de senha forte, bloqueio após 5 tentativas, MFA obrigatório, bcrypt para senhas
                  </AlertDescription>
                </Alert>

                {!mfaRequired && !secureLoginSuccess && (
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium">Usuário:</label>
                      <Input
                        placeholder="admin"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        disabled={accountLocked}
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium">Senha (mín. 8 caracteres, complexa):</label>
                      <Input
                        type="password"
                        placeholder="S3nh@F0rt3!2024#Seg"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={accountLocked}
                      />
                    </div>

                    {accountLocked && (
                      <Alert variant="destructive">
                        <Lock className="h-4 w-4" />
                        <AlertDescription>
                          Conta bloqueada após múltiplas tentativas falhas. Aguarde 5 minutos.
                        </AlertDescription>
                      </Alert>
                    )}

                    {failedAttempts > 0 && !accountLocked && (
                      <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                          {failedAttempts} tentativa(s) falha(s). Bloqueio em {5 - failedAttempts} tentativas.
                        </AlertDescription>
                      </Alert>
                    )}

                    <Button
                      onClick={handleSecureLogin}
                      className="w-full bg-green-600 hover:bg-green-700"
                      disabled={accountLocked}
                    >
                      <Lock className="mr-2 h-4 w-4" />
                      Login Seguro (Etapa 1)
                    </Button>
                  </div>
                )}

                {mfaRequired && !secureLoginSuccess && (
                  <div className="space-y-3">
                    <Alert className="border-blue-500 bg-blue-50 dark:bg-blue-950">
                      <Key className="h-4 w-4 text-blue-600" />
                      <AlertDescription>
                        <strong>Autenticação Multifator Necessária</strong><br />
                        Digite o código de 6 dígitos do seu app autenticador
                      </AlertDescription>
                    </Alert>

                    <div>
                      <label className="text-sm font-medium">Código MFA:</label>
                      <Input
                        placeholder="000000"
                        value={mfaCode}
                        onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        maxLength={6}
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        💡 Dica: O código foi exibido no alert anterior (simulação)
                      </p>
                    </div>

                    <Button
                      onClick={handleMfaVerification}
                      className="w-full bg-blue-600 hover:bg-blue-700"
                    >
                      <Shield className="mr-2 h-4 w-4" />
                      Verificar MFA (Etapa 2)
                    </Button>

                    <Button
                      onClick={() => {
                        setMfaRequired(false);
                        setMfaCode("");
                      }}
                      variant="ghost"
                      className="w-full"
                    >
                      Cancelar
                    </Button>
                  </div>
                )}

                {secureLoginSuccess && (
                  <Alert className="border-green-500 bg-green-100 dark:bg-green-900">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <AlertDescription>
                      <strong>✅ Login Seguro Bem-Sucedido!</strong><br />
                      Todas as camadas de segurança foram validadas com sucesso.
                      <Button
                        onClick={() => {
                          setSecureLoginSuccess(false);
                          setPassword("");
                          setMfaCode("");
                        }}
                        variant="outline"
                        size="sm"
                        className="mt-2 w-full"
                      >
                        Logout
                      </Button>
                    </AlertDescription>
                  </Alert>
                )}

                <div className="bg-muted p-4 rounded-md">
                  <h4 className="font-semibold text-sm mb-2">Credenciais de Teste:</h4>
                  <div className="text-xs font-mono bg-background p-3 rounded space-y-1">
                    <div><strong>Usuário:</strong> admin</div>
                    <div><strong>Senha:</strong> S3nh@F0rt3!2024#Seg</div>
                    <div><strong>MFA:</strong> 123456 (ou código exibido no alert)</div>
                  </div>
                </div>

                <div className="bg-muted p-4 rounded-md">
                  <h4 className="font-semibold text-sm mb-2">Código Seguro:</h4>
                  <pre className="text-xs bg-black text-green-400 p-3 rounded overflow-x-auto">
{`// ✅ SEGURO
const bcrypt = require('bcrypt');
const rateLimit = require('express-rate-limit');
const speakeasy = require('speakeasy');

// Rate limiting
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 5, // 5 tentativas
  message: 'Muitas tentativas'
});

app.post('/login', loginLimiter, async (req, res) => {
  const { username, password, mfaToken } = req.body;
  
  // Validar complexidade de senha
  if (!isStrongPassword(password)) {
    return res.status(400).json({ 
      error: 'Senha deve ter 12+ caracteres, 
              maiúsculas, minúsculas, números 
              e símbolos' 
    });
  }
  
  const user = await db.users.findOne({ username });
  
  // Verificar senha com bcrypt
  const valid = await bcrypt.compare(
    password, 
    user.passwordHash
  );
  
  if (!valid) {
    user.failedAttempts++;
    if (user.failedAttempts >= 5) {
      user.lockedUntil = Date.now() + 300000;
    }
    await user.save();
    return res.status(401).json({ error: 'Invalid' });
  }
  
  // Validar MFA (TOTP)
  const mfaValid = speakeasy.totp.verify({
    secret: user.mfaSecret,
    encoding: 'base32',
    token: mfaToken,
    window: 2
  });
  
  if (!mfaValid) {
    return res.status(401).json({ 
      error: 'MFA inválido' 
    });
  }
  
  // Resetar tentativas falhas
  user.failedAttempts = 0;
  await user.save();
  
  const token = jwt.sign(
    { id: user.id }, 
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
  
  res.json({ token });
});`}
                  </pre>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Comparação de Políticas */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle className="text-sm">Requisitos de Senha Forte</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-destructive/10 p-3 rounded-md border border-destructive/30">
                <p className="font-semibold mb-2 text-destructive">❌ Política Fraca:</p>
                <ul className="text-xs space-y-1 list-disc list-inside text-muted-foreground">
                  <li>Sem requisito mínimo de caracteres</li>
                  <li>Aceita senhas comuns (123456, password)</li>
                  <li>Sem exigência de complexidade</li>
                  <li>Sem validação de força</li>
                  <li>Permitido reutilizar senhas antigas</li>
                </ul>
              </div>

              <div className="bg-green-50 dark:bg-green-950 p-3 rounded-md border border-green-500/30">
                <p className="font-semibold mb-2 text-green-600">✅ Política Forte:</p>
                <ul className="text-xs space-y-1 list-disc list-inside text-muted-foreground">
                  <li>Mínimo 12 caracteres (recomendado)</li>
                  <li>Maiúsculas, minúsculas, números e símbolos</li>
                  <li>Bloqueia senhas de dicionário comum</li>
                  <li>Verificação de senhas vazadas (HaveIBeenPwned)</li>
                  <li>Histórico de senhas (últimas 5 não podem ser reutilizadas)</li>
                  <li>Expiração de senha (90-180 dias)</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DemoBox>
  );

  return (
    <ActivityTemplate
      title="Broken Authentication (Autenticação Quebrada)"
      subtitle="Senhas Fracas, Falta de MFA e Políticas de Segurança Inadequadas"
      difficulty="Médio"
      explanation="Broken Authentication ocorre quando sistemas de autenticação são implementados incorretamente, permitindo que atacantes comprometam senhas, chaves ou tokens de sessão para assumir identidades de outros usuários. As causas mais comuns incluem: permitir senhas fracas ou conhecidas, não implementar autenticação multifator (MFA), ausência de rate limiting (permitindo ataques de força bruta), armazenamento de senhas em texto plano ou com hash fraco, não bloquear contas após tentativas falhas, e sessões que não expiram. Ataques de dicionário testam milhares de senhas comuns automaticamente, enquanto força bruta testa todas as combinações possíveis. Senhas como '123456', 'password', 'admin' estão em listas públicas de senhas vazadas, tornando contas com essas senhas extremamente vulneráveis. A implementação de MFA adiciona uma segunda camada de verificação (algo que você sabe + algo que você tem), tornando o comprometimento muito mais difícil mesmo se a senha for descoberta."
      demoComponent={demoComponent}
      attackSteps={[
        {
          number: 1,
          title: "Reconhecimento e Enumeração de Usuários",
          description: "O atacante identifica nomes de usuários válidos através de mensagens de erro diferentes ('usuário não existe' vs 'senha incorreta'), formulários de recuperação de senha, ou tentando usernames comuns (admin, root, test, user)."
        },
        {
          number: 2,
          title: "Preparação de Lista de Senhas",
          description: "O atacante obtém listas de senhas comuns de breaches públicos (RockYou, HaveIBeenPwned) ou cria wordlists personalizadas. As 100 senhas mais comuns cobrem ~10% de todas as contas na internet."
        },
        {
          number: 3,
          title: "Ataque de Dicionário Automatizado",
          description: "Usando ferramentas como Hydra, Burp Suite ou scripts customizados, o atacante testa milhares de senhas automaticamente contra o sistema. Sem rate limiting, podem tentar centenas de senhas por segundo."
        },
        {
          number: 4,
          title: "Bypass de Proteções Fracas",
          description: "Se houver CAPTCHA, tentam bypass com serviços de resolução. Se houver rate limiting por IP, usam proxies rotativos ou botnets. Account lockout pode ser bypassado se resetar após curto período."
        },
        {
          number: 5,
          title: "Comprometimento e Movimentação Lateral",
          description: "Ao obter acesso, o atacante pode: roubar dados sensíveis, escalar privilégios, tentar mesmas credenciais em outros sistemas (credential stuffing), ou instalar backdoors para acesso persistente."
        }
      ]}
      preventionMeasures={[
        {
          title: "Política de Senha Forte Obrigatória",
          description: "Exija mínimo 12 caracteres com combinação de maiúsculas, minúsculas, números e símbolos. Use zxcvbn ou similar para medir força real. Bloqueie senhas de listas de breaches públicos (HaveIBeenPwned API). Implemente histórico de senhas (últimas 5-10 não podem ser reutilizadas)."
        },
        {
          title: "Autenticação Multifator (MFA) Obrigatória",
          description: "Implemente MFA baseado em TOTP (Google Authenticator, Authy) ou FIDO2/WebAuthn (chaves de segurança físicas). SMS é menos seguro mas melhor que nada. MFA torna ataques de força bruta inúteis mesmo com senha descoberta."
        },
        {
          title: "Rate Limiting e Account Lockout",
          description: "Limite tentativas de login: 5 falhas = bloqueio temporário de 5-15 minutos. Implemente rate limiting por IP e por username. Use CAPTCHA após 3 tentativas falhas. Monitore padrões de ataque (muitas tentativas de IPs diferentes)."
        },
        {
          title: "Bcrypt/Argon2 para Hash de Senhas",
          description: "NUNCA armazene senhas em texto plano! Use bcrypt (cost factor 12+) ou Argon2id para hashing. Esses algoritmos são intencionalmente lentos, tornando força bruta offline impraticável. Adicione salt único por usuário."
        },
        {
          title: "Monitoramento e Alertas de Segurança",
          description: "Implemente logging de todas as tentativas de autenticação. Alerte usuários sobre logins de novos dispositivos/localizações. Notifique sobre múltiplas tentativas falhas. Use SIEM para detectar padrões de ataque coordenados."
        },
        {
          title: "Sessões Seguras e Tempo de Expiração",
          description: "Use tokens JWT com expiração curta (15-60 min). Implemente refresh tokens armazenados com segurança. Sessions devem expirar após inatividade (30 min) e ter logout adequado. Use flags HttpOnly, Secure e SameSite em cookies."
        },
        {
          title: "Educação de Usuários",
          description: "Forneça medidor de força de senha em tempo real. Recomende gerenciadores de senha (1Password, Bitwarden). Avise sobre phishing e reutilização de senhas. Envie notificações se senha do usuário aparecer em breach público."
        },
        {
          title: "Proteção Contra Credential Stuffing",
          description: "Detecte logins automatizados através de fingerprinting de browser, análise de comportamento (velocidade de digitação), e CAPTCHA inteligente. Implemente device fingerprinting para detectar botnets. Use serviços como Cloudflare Bot Management."
        }
      ]}
    />
  );
};

export default BrokenAuthentication;
