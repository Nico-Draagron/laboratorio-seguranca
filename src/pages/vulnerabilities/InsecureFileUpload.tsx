import { useState } from "react";
import { ActivityTemplate } from "@/components/ActivityTemplate";
import { DemoBox } from "@/components/DemoBox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, AlertTriangle, CheckCircle2, FileWarning } from "lucide-react";

const InsecureFileUpload = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadMessage, setUploadMessage] = useState<string>("");
  const [uploadStatus, setUploadStatus] = useState<"idle" | "success" | "warning">("idle");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setUploadMessage("");
      setUploadStatus("idle");
    }
  };

  const handleUpload = () => {
    if (!selectedFile) {
      setUploadMessage("Por favor, selecione um arquivo primeiro.");
      setUploadStatus("idle");
      return;
    }

    const fileName = selectedFile.name;
    const fileExtension = fileName.split('.').pop()?.toLowerCase();
    const fileSize = (selectedFile.size / 1024).toFixed(2);

    // Simular upload bem-sucedido
    const uploadUrl = `https://servidor-vulnerable.com/uploads/${fileName}`;
    
    if (fileExtension === 'html' || fileExtension === 'htm') {
      setUploadMessage(
        `⚠️ Arquivo "${fileName}" (${fileSize} KB) foi enviado e hospedado em: ${uploadUrl}\n\n` +
        `🚨 PERIGO: Este arquivo HTML poderia executar scripts maliciosos no servidor ou no navegador de outros usuários! ` +
        `Um atacante pode incluir JavaScript malicioso, roubar cookies, redirecionar usuários ou desfigurar o site.`
      );
      setUploadStatus("warning");
    } else if (['php', 'jsp', 'asp', 'aspx', 'exe', 'sh', 'bat'].includes(fileExtension || '')) {
      setUploadMessage(
        `⚠️ Arquivo "${fileName}" (${fileSize} KB) foi enviado e hospedado em: ${uploadUrl}\n\n` +
        `🚨 CRÍTICO: Este arquivo executável poderia comprometer completamente o servidor! ` +
        `Um atacante pode executar comandos arbitrários, instalar backdoors ou assumir controle total do sistema.`
      );
      setUploadStatus("warning");
    } else {
      setUploadMessage(
        `✅ Arquivo "${fileName}" (${fileSize} KB) foi enviado com sucesso!\n\n` +
        `Arquivo hospedado em: ${uploadUrl}\n\n` +
        `Nota: Mesmo arquivos aparentemente inofensivos podem ser perigosos sem validação adequada.`
      );
      setUploadStatus("success");
    }
  };

  const demoComponent = (
    <DemoBox 
      title="Upload Inseguro de Arquivos"
      description="Esta aplicação aceita QUALQUER tipo de arquivo sem validação"
    >
      <div className="space-y-4">
        <Card className="bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload de Arquivo
            </CardTitle>
            <CardDescription>
              Selecione qualquer arquivo para fazer upload (sem restrições!)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-3">
              <Input
                type="file"
                onChange={handleFileChange}
                className="cursor-pointer"
                accept="*"
              />
              
              {selectedFile && (
                <div className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                  <p><strong>Arquivo selecionado:</strong> {selectedFile.name}</p>
                  <p><strong>Tipo:</strong> {selectedFile.type || 'Desconhecido'}</p>
                  <p><strong>Tamanho:</strong> {(selectedFile.size / 1024).toFixed(2)} KB</p>
                </div>
              )}

              <Button 
                onClick={handleUpload}
                disabled={!selectedFile}
                className="w-full"
              >
                <Upload className="mr-2 h-4 w-4" />
                Fazer Upload
              </Button>
            </div>

            {uploadMessage && (
              <Alert variant={uploadStatus === "warning" ? "destructive" : "default"}>
                {uploadStatus === "warning" && <AlertTriangle className="h-4 w-4" />}
                {uploadStatus === "success" && <CheckCircle2 className="h-4 w-4" />}
                <AlertDescription className="whitespace-pre-line">
                  {uploadMessage}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        <Card className="bg-destructive/5 border-destructive/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <FileWarning className="h-5 w-5" />
              Teste com Diferentes Arquivos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <p className="font-semibold">Experimente fazer upload de:</p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Arquivo .html com código JavaScript malicioso</li>
                <li>Arquivo .php que poderia executar no servidor</li>
                <li>Arquivo .exe que poderia instalar malware</li>
                <li>Arquivo com dupla extensão: malware.txt.exe</li>
                <li>Arquivo com nome malicioso: ../../../etc/passwd</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </DemoBox>
  );

  return (
    <ActivityTemplate
      title="Upload Inseguro de Arquivos"
      subtitle="Aprenda sobre os riscos de aceitar uploads sem validação adequada"
      difficulty="Médio"
      explanation="Upload Inseguro de Arquivos ocorre quando uma aplicação permite que usuários façam upload de arquivos sem validar adequadamente o tipo, conteúdo ou nome do arquivo. Isso pode permitir que atacantes enviem arquivos maliciosos como scripts executáveis (.php, .jsp, .asp), páginas HTML com JavaScript malicioso, ou até mesmo executáveis (.exe, .sh) que podem comprometer o servidor ou outros usuários. A falta de validação pode resultar em execução remota de código, cross-site scripting (XSS), defacement do site, ou instalação de malware."
      demoComponent={demoComponent}
      attackSteps={[
        {
          number: 1,
          title: "Reconhecimento da Funcionalidade",
          description: "O atacante identifica um campo de upload de arquivo na aplicação e testa se há validações de tipo ou extensão."
        },
        {
          number: 2,
          title: "Criação de Arquivo Malicioso",
          description: "O atacante cria um arquivo malicioso, como um shell PHP (webshell.php) que permite executar comandos no servidor, ou um arquivo HTML com JavaScript malicioso."
        },
        {
          number: 3,
          title: "Tentativa de Upload",
          description: "O atacante faz upload do arquivo malicioso. Se não houver validação, o arquivo é aceito e armazenado no servidor."
        },
        {
          number: 4,
          title: "Acesso ao Arquivo Hospedado",
          description: "O atacante descobre ou adivinha a URL onde o arquivo foi armazenado (ex: /uploads/webshell.php) e acessa diretamente."
        },
        {
          number: 5,
          title: "Execução e Comprometimento",
          description: "O arquivo malicioso é executado pelo servidor ou navegador, permitindo ao atacante executar comandos, roubar dados, instalar backdoors ou comprometer outros usuários."
        }
      ]}
      preventionMeasures={[
        {
          title: "Validar Tipo MIME",
          description: "Verifique o tipo MIME real do arquivo no servidor (não apenas a extensão). Use bibliotecas como 'file-type' ou 'magic' para detectar o tipo real do arquivo baseado em seu conteúdo."
        },
        {
          title: "Validar Extensão com Whitelist",
          description: "Use uma lista de extensões permitidas (whitelist) ao invés de bloquear extensões perigosas (blacklist). Exemplo: permitir apenas .jpg, .png, .pdf."
        },
        {
          title: "Sanitizar Nomes de Arquivo",
          description: "Remova ou substitua caracteres especiais, path traversal (../) e renomeie arquivos com nomes únicos gerados pelo sistema (UUID) para evitar sobrescrita e ataques de path traversal."
        },
        {
          title: "Armazenar Fora do Webroot",
          description: "Armazene arquivos enviados fora do diretório público do servidor web para que não possam ser acessados e executados diretamente via URL."
        },
        {
          title: "Limitar Tamanho do Arquivo",
          description: "Implemente limites de tamanho para prevenir ataques de negação de serviço (DoS) através de uploads de arquivos grandes que consomem espaço em disco."
        },
        {
          title: "Escanear por Malware",
          description: "Use ferramentas antivírus ou scanners de malware (como ClamAV) para verificar arquivos enviados antes de armazená-los definitivamente."
        },
        {
          title: "Configurar Permissões Corretas",
          description: "Configure o diretório de upload com permissões que impeçam execução de scripts (no-execute). No Apache, use .htaccess para desabilitar execução de PHP."
        },
        {
          title: "Content-Type Header Correto",
          description: "Ao servir arquivos para download, use Content-Disposition: attachment e configure o Content-Type correto para forçar download ao invés de execução no navegador."
        }
      ]}
    />
  );
};

export default InsecureFileUpload;
