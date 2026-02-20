import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import FoodAnalysis from "@/pages/FoodAnalysis";
import Plans from "@/pages/Plans";
import Family from "@/pages/Family";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    // Redirect logic handled by use-auth hook or auth-utils generally, 
    // but for UX let's show landing or redirect.
    // Ideally use wouter's useLocation here to redirect.
    // For now, render Landing as fallback if not logged in.
    return <Landing />;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => {
        const { user, isLoading } = useAuth();
        if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
        return user ? <Dashboard /> : <Landing />;
      }} />
      <Route path="/food">
        {() => <ProtectedRoute component={FoodAnalysis} />}
      </Route>
      <Route path="/plans">
        {() => <ProtectedRoute component={Plans} />}
      </Route>
      <Route path="/family">
        {() => <ProtectedRoute component={Family} />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
