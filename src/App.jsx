import React, { useEffect, Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { NavBar } from "./components/layout/NavBar";
import { AlertBar, EdgeGlow, StormAlertOverlay } from "./components/alerts/index";
import { useStormStore } from "./store/useStormStore";
import { useSolarData, useKpForecast, useSatelliteRisk, useGridRisk, useAdvisory } from "./hooks/index";

// Lazy-loaded pages
const Dashboard  = lazy(() => import("./pages/Dashboard"));
const StormSim   = lazy(() => import("./pages/StormSim"));
const Satellites = lazy(() => import("./pages/Satellites"));
const GridMap    = lazy(() => import("./pages/GridMap"));
const Replay     = lazy(() => import("./pages/Replay"));
const Advisory   = lazy(() => import("./pages/Advisory"));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 2, staleTime: 30_000 } },
});

// Page transition variants
const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0,  transition: { duration: 0.4, ease: [0.25,0.1,0.25,1] } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.25 } },
};

// Skeleton fallback
const PageSkeleton = () => (
  <div style={{
    minHeight: "100vh",
    background: "var(--color-bg-primary)",
    paddingTop: 80,
    padding: "80px 20px 20px",
    display: "grid",
    gap: 12,
  }}>
    {[220, 160, 300].map((h, i) => (
      <div key={i} className="skeleton" style={{ height: h, borderRadius: 12 }} />
    ))}
  </div>
);

// Data bootstrapper
function DataBootstrap() {
  useSolarData();
  useKpForecast();
  useSatelliteRisk();
  useGridRisk();
  useAdvisory();

  const { solarWind, showAlertOverlay, alertDismissed } = useStormStore();

  // Show alert overlay on G3+ detection
  useEffect(() => {
    if (!solarWind) return;
    if (solarWind.kp_current >= 7 && !alertDismissed) {
      showAlertOverlay();
    }
  }, [solarWind?.storm_class, showAlertOverlay, alertDismissed]);

  return null;
}

// Animated routes
function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div key={location.pathname} variants={pageVariants} initial="initial" animate="animate" exit="exit">
        <Suspense fallback={<PageSkeleton />}>
          <Routes location={location}>
            <Route path="/"           element={<Dashboard />}  />
            <Route path="/storm-sim"  element={<StormSim />}   />
            <Route path="/satellites" element={<Satellites />} />
            <Route path="/grid"       element={<GridMap />}    />
            <Route path="/replay"     element={<Replay />}     />
            <Route path="/advisory"   element={<Advisory />}   />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <DataBootstrap />
        <NavBar />
        <AlertBar />
        <EdgeGlow />
        <StormAlertOverlay />
        <AnimatedRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
