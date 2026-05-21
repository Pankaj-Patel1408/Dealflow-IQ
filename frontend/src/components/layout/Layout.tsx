import React, { useState } from "react";
import { Outlet, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Sidebar from "./Sidebar";
import { motion, AnimatePresence } from "framer-motion";
import { Menu } from "lucide-react";
import { Dialog, DialogSheetContent, DialogTitle } from "@/components/ui/dialog";

export default function Layout() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-gradient-primary animate-pulse shadow-glow" />
          <p className="text-xs text-text-muted">Loading…</p>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block lg:w-56 lg:shrink-0">
        <Sidebar />
      </div>

      {/* Mobile Menu Button + Main Content */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between h-14 border-b border-border px-4 bg-surface-2">
          <button
            onClick={() => setMobileDrawerOpen(true)}
            className="flex items-center justify-center w-9 h-9 rounded-lg text-text hover:bg-overlay-subtle transition-colors"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-primary shadow-glow-sm">
              <span className="text-xs font-bold text-white">D</span>
            </div>
            <span className="text-sm font-bold text-gradient">DealFlow IQ</span>
          </div>
          <div className="w-9" />
        </div>

        {/* Mobile Sidebar Drawer */}
        <Dialog open={mobileDrawerOpen} onOpenChange={setMobileDrawerOpen}>
          <DialogSheetContent
            showCloseButton={false}
            className="w-80 bg-surface-2 p-0"
            aria-describedby={undefined}
          >
            <DialogTitle className="sr-only">Navigation menu</DialogTitle>
            <Sidebar onClose={() => setMobileDrawerOpen(false)} />
          </DialogSheetContent>
        </Dialog>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
