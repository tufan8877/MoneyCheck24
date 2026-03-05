import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

// Pages
import Home from "./pages/Home";
import Check from "./pages/Check";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/app/Dashboard";
import AdminLeads from "./pages/admin/Leads";
import AdminLeadDetail from "./pages/admin/LeadDetail";

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Home} />
      <Route path="/check" component={Check} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      
      {/* Placeholder Static Routes for completeness */}
      <Route path="/pricing" component={() => <Home />} />
      <Route path="/faq" component={() => <Home />} />
      <Route path="/about" component={() => <Home />} />
      <Route path="/privacy" component={() => <Home />} />
      <Route path="/imprint" component={() => <Home />} />

      {/* User App Routes */}
      <Route path="/app/dashboard" component={Dashboard} />
      <Route path="/app/documents" component={() => <Dashboard />} />
      <Route path="/app/messages" component={() => <Dashboard />} />
      <Route path="/app/profile" component={() => <Dashboard />} />

      {/* Admin Routes */}
      <Route path="/admin/dashboard" component={AdminLeads} />
      <Route path="/admin/leads" component={AdminLeads} />
      <Route path="/admin/leads/:id" component={AdminLeadDetail} />
      <Route path="/admin/settings" component={AdminLeads} />

      {/* Fallback to 404 */}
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
