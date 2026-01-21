import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";
import NotFound from "@/pages/not-found";

import Home from "@/pages/Home";
import PatientIntake from "@/pages/PatientIntake";
import PublicWaitingRoom from "@/pages/PublicWaitingRoom";
import NurseDashboard from "@/pages/NurseDashboard";
import DoctorDashboard from "@/pages/DoctorDashboard";
import ProtectedOperations from "@/pages/ProtectedOperations";

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/patient" component={PatientIntake} />
        <Route path="/waiting-room" component={PublicWaitingRoom} />
        <Route path="/nurse" component={NurseDashboard} />
        <Route path="/doctor" component={DoctorDashboard} />
        <Route path="/operations" component={ProtectedOperations} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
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
