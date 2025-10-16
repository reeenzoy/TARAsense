import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import MsmeDashboard from "./pages/msme/Dashboard";
import CreateStudy from "./pages/msme/CreateStudy";
import Results from "./pages/msme/Results";
import FICBooking from "./pages/msme/FICBooking";
import Assistant from "./pages/msme/Assistant";
import ConsumerSurvey from "./pages/consumer/Survey";
import ConsumerProfile from "./pages/consumer/Profile";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          
          {/* MSME Routes */}
          <Route path="/msme/dashboard" element={<MsmeDashboard />} />
          <Route path="/msme/create-study" element={<CreateStudy />} />
          <Route path="/msme/results/:id" element={<Results />} />
          <Route path="/msme/fic-booking" element={<FICBooking />} />
          <Route path="/msme/assistant" element={<Assistant />} />
          
          {/* Consumer Routes */}
          <Route path="/consumer/survey/:id" element={<ConsumerSurvey />} />
          <Route path="/consumer/profile" element={<ConsumerProfile />} />
          
          {/* 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
