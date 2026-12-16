import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SelectionProvider } from "@/contexts/SelectionContext";
import { CustomStylesProvider } from "@/contexts/CustomStylesContext";
import Index from "./pages/Index";
import HaircutCatalog from "./pages/HaircutCatalog";
import HaircutDetails from "./pages/HaircutDetails";
import BeardCatalog from "./pages/BeardCatalog";
import BeardDetails from "./pages/BeardDetails";
import Confirmation from "./pages/Confirmation";
import BarberView from "./pages/BarberView";
import NotFound from "./pages/NotFound";
import { BancadaVisualPage } from "@/features/bancada-visual";
import { PerfilBarbeariaPage } from "@/features/perfil-agendamento";
import { AgendamentoPage } from "@/features/perfil-agendamento";
import { MapaPage } from "@/features/mapa";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <CustomStylesProvider>
        <SelectionProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/haircut" element={<HaircutCatalog />} />
              <Route path="/haircut/details" element={<HaircutDetails />} />
              <Route path="/beard" element={<BeardCatalog />} />
              <Route path="/beard/details" element={<BeardDetails />} />
              <Route path="/confirmation" element={<Confirmation />} />
              <Route path="/barber-view" element={<BarberView />} />
              <Route path="/perfil-barbearia" element={<PerfilBarbeariaPage />} />
              <Route path="/agendamento" element={<AgendamentoPage />} />
              <Route path="/atendimento-visual" element={<BancadaVisualPage />} />
              <Route path="/mapa" element={<MapaPage />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </SelectionProvider>
      </CustomStylesProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
