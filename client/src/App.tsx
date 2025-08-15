import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { useIsMobile } from "@/hooks/use-mobile";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Employees from "@/pages/employees";
import Recognition from "@/pages/recognition";
import Records from "@/pages/records";
import Settings from "@/pages/settings";
import SubscriptionPage from "@/pages/subscription";
import Sidebar from "@/components/layout/sidebar";
import MobileHeader from "@/components/layout/mobile-header";
import NotFound from "@/pages/not-found";

// Get page title helper
function getPageTitle(path: string) {
  const titleMap: Record<string, string> = {
    "/": "Dashboard",
    "/dashboard": "Dashboard", 
    "/employees": "Funcionários",
    "/recognition": "Reconhecimento",
    "/records": "Registros",
    "/settings": "Configurações",
    "/subscription": "Assinatura"
  };
  return titleMap[path] || "FaceTime Pro";
}

function AuthenticatedApp() {
  const { user, isLoading } = useAuth();
  const isMobile = useIsMobile();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white">Carregando...</div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  if (isMobile) {
    return (
      <div className="min-h-screen flex flex-col">
        <Switch>
          <Route path="/">
            {() => (
              <>
                <MobileHeader title={getPageTitle("/")} />
                <div className="flex-1 overflow-auto">
                  <Dashboard />
                </div>
              </>
            )}
          </Route>
          <Route path="/dashboard">
            {() => (
              <>
                <MobileHeader title={getPageTitle("/dashboard")} />
                <div className="flex-1 overflow-auto">
                  <Dashboard />
                </div>
              </>
            )}
          </Route>
          <Route path="/employees">
            {() => (
              <>
                <MobileHeader title={getPageTitle("/employees")} />
                <div className="flex-1 overflow-auto">
                  <Employees />
                </div>
              </>
            )}
          </Route>
          <Route path="/recognition">
            {() => (
              <>
                <MobileHeader title={getPageTitle("/recognition")} />
                <div className="flex-1 overflow-auto">
                  <Recognition />
                </div>
              </>
            )}
          </Route>
          <Route path="/records">
            {() => (
              <>
                <MobileHeader title={getPageTitle("/records")} />
                <div className="flex-1 overflow-auto">
                  <Records />
                </div>
              </>
            )}
          </Route>
          <Route path="/settings">
            {() => (
              <>
                <MobileHeader title={getPageTitle("/settings")} />
                <div className="flex-1 overflow-auto">
                  <Settings />
                </div>
              </>
            )}
          </Route>
          <Route path="/subscription">
            {() => (
              <>
                <MobileHeader title={getPageTitle("/subscription")} />
                <div className="flex-1 overflow-auto">
                  <SubscriptionPage />
                </div>
              </>
            )}
          </Route>
          <Route>
            {() => (
              <>
                <MobileHeader title="Página não encontrada" />
                <div className="flex-1 overflow-auto">
                  <NotFound />
                </div>
              </>
            )}
          </Route>
        </Switch>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/employees" component={Employees} />
          <Route path="/recognition" component={Recognition} />
          <Route path="/records" component={Records} />
          <Route path="/settings" component={Settings} />
          <Route path="/subscription" component={SubscriptionPage} />
          <Route component={NotFound} />
        </Switch>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <AuthenticatedApp />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
