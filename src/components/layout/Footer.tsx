import React from "react";
import { Link } from "react-router-dom";
import { Leaf, ShieldCheck, Heart } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-border/40 bg-background/50 backdrop-blur-sm mt-auto py-8">
      <div className="container mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Leaf className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          <span className="text-sm font-semibold tracking-tight text-foreground">
            EcoQuest Glow
          </span>
          <span className="text-xs text-muted-foreground">
            — India Carbon Footprint & Simulator
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
          <Link
            to="/methodology"
            className="hover:text-emerald-400 transition-colors flex items-center gap-1"
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Methodology & Sources
          </Link>
          <span>•</span>
          <Link to="/calculator" className="hover:text-emerald-400 transition-colors">
            Calculator
          </Link>
          <span>•</span>
          <Link to="/simulator" className="hover:text-emerald-400 transition-colors">
            What-If Simulator
          </Link>
          <span>•</span>
          <Link to="/quests" className="hover:text-emerald-400 transition-colors">
            Climate Quests
          </Link>
        </div>

        <div className="text-xs text-muted-foreground flex items-center gap-1">
          <span>Client-side only. Zero tracking.</span>
          <Heart className="h-3 w-3 text-red-400 inline" aria-hidden="true" />
        </div>
      </div>
    </footer>
  );
};
