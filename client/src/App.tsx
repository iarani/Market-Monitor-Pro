import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sidebar } from "@/components/Sidebar";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

// Pages
import Dashboard from "@/pages/Dashboard";
import Competitors from "@/pages/Competitors";
import Mentions from "@/pages/Mentions";
import IndustryNews from "@/pages/IndustryNews";
import Reports from "@/pages/Reports";
import NotFound from "@/pages/not-found";

function ProtectedRoute({ component: Component, ...rest }: any) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      window.location.href = "/api/login";
    }
  }, [user, isLoading, setLocation]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  return <Component {...rest} />;
}

function Router() {
  return (
    <div className="flex min-h-screen bg-background text-foreground font-sans antialiased selection:bg-primary/20">
      {/* Sidebar Layout */}
      <Sidebar />
      
      <main className="flex-1 md:pl-72 transition-all duration-300 ease-in-out">
        <div className="container max-w-7xl mx-auto p-4 md:p-8 pt-20 md:pt-8 min-h-screen">
          <Switch>
            <Route path="/">
              <ProtectedRoute component={Dashboard} />
            </Route>
            <Route path="/competitors">
              <ProtectedRoute component={Competitors} />
            </Route>
            <Route path="/mentions">
              <ProtectedRoute component={Mentions} />
            </Route>
            <Route path="/news">
              <ProtectedRoute component={IndustryNews} />
            </Route>
            <Route path="/reports">
              <ProtectedRoute component={Reports} />
            </Route>
            <Route component={NotFound} />
          </Switch>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
