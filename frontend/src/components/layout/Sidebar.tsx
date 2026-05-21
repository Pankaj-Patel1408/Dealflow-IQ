import React from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  GitBranch,
  BarChart3,
  LogOut,
  Zap,
  User,
  Sun,
  Moon,
  X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { motion } from "framer-motion";

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

const salesLinks: NavItem[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/leads", label: "Leads", icon: Users },
  { to: "/pipeline", label: "Pipeline", icon: GitBranch },
  { to: "/developers", label: "Team", icon: BarChart3 },
];

interface SidebarProps {
  onClose?: () => void;
}

export default function Sidebar({ onClose }: SidebarProps) {
  const { user, signOut, isSales } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const isDrawer = Boolean(onClose);

  const handleLogout = () => {
    signOut();
    toast.success("Logged out");
    navigate("/login");
    onClose?.();
  };

  const handleNavigation = () => {
    onClose?.();
  };

  const links: NavItem[] = isSales
    ? salesLinks
    : [{ to: "/profile", label: "My Profile", icon: User }];

  const isActive = (to: string, end?: boolean) =>
    end ? location.pathname === to : location.pathname.startsWith(to);

  return (
    <aside className="flex h-dvh w-full shrink-0 flex-col glass-strong border-r border-border lg:h-screen lg:w-56">
      {/* Logo */}
      <div className="flex h-14 items-center justify-between px-4 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary shadow-glow-sm">
            <Zap className="h-4 w-4 text-white" />
          </div>
          <span
            className={cn(
              "text-sm font-bold text-gradient",
              !isDrawer && "hidden lg:inline",
            )}
          >
            DealFlow IQ
          </span>
        </div>

        <div className="flex items-center gap-1">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-md text-text-muted hover:bg-overlay-subtle hover:text-text transition-all"
            title={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {isDrawer && (
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-md text-text-muted hover:bg-overlay-subtle hover:text-text transition-all"
              aria-label="Close menu"
              title="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 scrollbar-thin">
        <ul className="space-y-1 px-2">
          {links.map(({ to, label, icon: Icon, end }) => {
            const active = isActive(to, end);
            return (
              <li key={to} className="relative">
                {active && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r-full bg-gradient-primary"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <NavLink
                  to={to}
                  end={end}
                  onClick={handleNavigation}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-200",
                    active
                      ? "nav-item-active text-indigo-400 font-medium"
                      : "text-text-muted hover:bg-overlay-subtle hover:text-text",
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      active ? "text-indigo-400" : "text-text-muted",
                    )}
                  />
                  <span>{label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User section */}
      <div className="border-t border-border p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-2 hover:bg-overlay-subtle transition-colors group">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-primary text-xs font-bold text-white shadow-glow-sm">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div
            className={cn(
              "min-w-0 flex-1",
              !isDrawer && "hidden lg:block",
            )}
          >
            <p className="truncate text-xs font-semibold text-text">
              {user?.name}
            </p>
            <p className="truncate text-[10px] text-text-muted capitalize">
              {user?.role}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="ml-auto flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-overlay-subtle hover:text-danger"
            title="Logout"
            aria-label="Logout"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
