import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Register from "./pages/register";
import { Ticket } from "./pages/Ticket";
import CarnivalIt from "./pages/carnival-It";
import CarnivalItRegister from "./pages/carnival-it-register";

function Router() {
  return (
    <Switch>
       <Route path="/" component={Home} />
      <Route path="/Vidhvaa_Carnival_2026" component={Home} />
      <Route path="/register" component={Register} />
      <Route path="/Vidhvaa_Carnival_2026_IT" component={CarnivalIt} />
      <Route path="/register_IT" component={CarnivalItRegister} />
      <Route path="/ticket" component={Ticket} />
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
