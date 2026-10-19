import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Sparkles, Menu, X, Leaf, Code } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./ThemeToggle";
import { navItems } from "./navItems";

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-lg transition-colors">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 transition-transform hover:scale-[1.02]"
          aria-label="EcoQuest Glow - Return to homepage"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/20 to-lime-500/20 border border-emerald-500/30 shadow-sm">
            <Leaf className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <Sparkles
              className="absolute -top-1 -right-1 h-3.5 w-3.5 text-lime-500 animate-pulse"
              aria-hidden="true"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-extrabold tracking-tight font-heading text-foreground">
              EcoQuest <span className="text-emerald-600 dark:text-emerald-400">Glow</span>
            </span>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
              India CO₂ Intelligence
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2" aria-label="Main navigation">
          {navItems.map((item) => {
            const isActive = location.pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                to={item.href}
                className={`flex items-center gap-2 px-3.5 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  isActive
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold border border-emerald-500/30 shadow-[0_0_12px_rgba(163,230,53,0.15)]"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon className={`h-4 w-4 ${isActive ? "text-emerald-600 dark:text-emerald-400" : ""}`} aria-hidden="true" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Right side controls: Dev Showcase & Theme Toggle */}
        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="hidden sm:inline-flex text-xs text-muted-foreground hover:text-foreground gap-1.5 h-8 px-2.5 rounded-lg border border-border/40"
            title="Design System Component Showcase"
          >
            <Link to="/dev">
              <Code className="h-3.5 w-3.5 text-emerald-500" />
              <span>UI Showcase</span>
            </Link>
          </Button>

          <ThemeToggle className="rounded-lg" />

          {/* Mobile menu trigger */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="lg:hidden text-foreground hover:bg-muted/60 h-9 w-9"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-border/60 bg-background/95 px-4 pt-2 pb-5 space-y-1.5 backdrop-blur-xl">
          {navItems.map((item) => {
            const isActive = location.pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                  isActive
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-semibold"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.name}
              </Link>
            );
          })}

          <div className="pt-2 border-t border-border/40">
            <Link
              to="/dev"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3.5 py-2 text-xs text-muted-foreground hover:text-foreground"
            >
              <Code className="h-4 w-4 text-emerald-500" />
              <span>Design System Showcase (/dev)</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
