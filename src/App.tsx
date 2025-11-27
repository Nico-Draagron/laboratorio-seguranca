import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import ReflectedXSS from "./pages/vulnerabilities/ReflectedXSS";
import StoredXSS from "./pages/vulnerabilities/StoredXSS";
import SQLILoginBypass from "./pages/vulnerabilities/SQLILoginBypass";
import BrokenAccessControl from "./pages/vulnerabilities/BrokenAccessControl";
import BrokenAuthentication from "./pages/vulnerabilities/BrokenAuthentication";
import InsecureFileUpload from "./pages/vulnerabilities/InsecureFileUpload";
import UnvalidatedRedirect from "./pages/vulnerabilities/UnvalidatedRedirect";
import SensitiveDataExposure from "./pages/vulnerabilities/SensitiveDataExposure";
import CSRFAttack from "./pages/vulnerabilities/CSRFAttack";
import PublicAPIExposure from "./pages/vulnerabilities/PublicAPIExposure";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/xss/reflected" element={<ReflectedXSS />} />
          <Route path="/xss/stored" element={<StoredXSS />} />
          <Route path="/sqli/login" element={<SQLILoginBypass />} />
          <Route path="/bac" element={<BrokenAccessControl />} />
          <Route path="/auth/weak-password" element={<BrokenAuthentication />} />
          <Route path="/upload/insecure" element={<InsecureFileUpload />} />
          <Route path="/redirect/unvalidated" element={<UnvalidatedRedirect />} />
          <Route path="/data/exposure" element={<SensitiveDataExposure />} />
          <Route path="/csrf" element={<CSRFAttack />} />
          <Route path="/api/public" element={<PublicAPIExposure />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
