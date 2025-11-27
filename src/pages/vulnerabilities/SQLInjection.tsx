import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const SQLInjection = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        <Button 
          variant="ghost" 
          onClick={() => navigate("/")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar ao catálogo
        </Button>
        
        <div className="bg-card p-8 rounded-lg shadow-card">
          <h1 className="text-3xl font-bold mb-4">SQL Injection (Login Bypass)</h1>
          <p className="text-muted-foreground mb-6">
            Esta atividade será implementada em breve. Aqui você aprenderá sobre SQL Injection.
          </p>
          
          <div className="bg-muted p-4 rounded-md">
            <h3 className="font-semibold mb-2">O que você aprenderá:</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
              <li>Como funcionam ataques de SQL Injection</li>
              <li>Técnicas de bypass de autenticação</li>
              <li>Uso de prepared statements</li>
              <li>Validação e sanitização de queries</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SQLInjection;
