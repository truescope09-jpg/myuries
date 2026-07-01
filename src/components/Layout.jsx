import React from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/AuthContext";
import Logo from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

export default function Layout() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 bg-background/90 backdrop-blur border-b border-border">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/home">
            <Logo markClassName="w-9 h-9" />
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link to="/home" className="hover:text-primary transition-colors">Courses</Link>
            <Link to="/verify" className="hover:text-primary transition-colors">Verify Certificate</Link>
            {isAuthenticated && <Link to="/dashboard" className="hover:text-primary transition-colors">Dashboard</Link>}
            {isAuthenticated && user?.role === "admin" && (
              <Link to="/admin" className="hover:text-primary transition-colors">Admin</Link>
            )}
          </nav>
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <div className="hidden sm:flex w-9 h-9 rounded-full bg-primary text-primary-foreground items-center justify-center font-heading font-semibold text-sm">
                  {(user?.full_name || user?.email || "U")[0].toUpperCase()}
                </div>
                <Button variant="ghost" size="icon" onClick={() => logout()}>
                  <LogOut className="w-4 h-4" />
                </Button>
              </>
            ) : (
              <Button onClick={() => navigate("/login")} className="font-medium">Log in</Button>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Mayur Interns — Academic Excellence, Verified.
      </footer>
    </div>
  );
}