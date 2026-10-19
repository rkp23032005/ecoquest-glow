import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout/Layout";
import { ErrorBoundary } from "@/components/layout/ErrorBoundary";
import { PageSkeleton } from "@/components/ui/page-skeleton";

// Lazy-loaded routes for optimal bundle code-splitting
const Home = lazy(() => import("@/pages/Home"));
const Calculator = lazy(() => import("@/pages/Calculator"));
const Results = lazy(() => import("@/pages/Results"));
const Simulator = lazy(() => import("@/pages/Simulator"));
const Quests = lazy(() => import("@/pages/Quests"));
const Methodology = lazy(() => import("@/pages/Methodology"));
const DevShowcase = lazy(() => import("@/pages/DevShowcase"));
const NotFound = lazy(() => import("@/pages/NotFound"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5,
    },
  },
});

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Layout>
              <Suspense fallback={<PageSkeleton />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/calculator" element={<Calculator />} />
                  <Route path="/results" element={<Results />} />
                  <Route path="/simulator" element={<Simulator />} />
                  <Route path="/quests" element={<Quests />} />
                  <Route path="/methodology" element={<Methodology />} />
                  <Route path="/dev" element={<DevShowcase />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </Layout>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default App;
