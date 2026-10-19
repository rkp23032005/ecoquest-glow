import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Compass, Calculator, Sliders, CheckSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

export const NotFound: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center space-y-6 max-w-lg mx-auto px-4">
      <div className="h-16 w-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-lg">
        <Compass className="h-8 w-8 animate-spin-slow" />
      </div>

      <div className="space-y-2">
        <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-muted text-muted-foreground">
          404 Error
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold font-heading text-foreground">
          Lost on the Climate Trail?
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-md mx-auto">
          The page you are looking for doesn't exist or has moved. Explore one of our core features instead:
        </p>
      </div>

      {/* Quick Nav Links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full pt-2">
        <Button asChild variant="outline" size="sm" className="gap-1.5 text-xs">
          <Link to="/calculator">
            <Calculator className="h-3.5 w-3.5 text-emerald-500" />
            <span>Calculator</span>
          </Link>
        </Button>

        <Button asChild variant="outline" size="sm" className="gap-1.5 text-xs">
          <Link to="/simulator">
            <Sliders className="h-3.5 w-3.5 text-teal-500" />
            <span>Simulator</span>
          </Link>
        </Button>

        <Button asChild variant="outline" size="sm" className="gap-1.5 text-xs">
          <Link to="/quests">
            <CheckSquare className="h-3.5 w-3.5 text-lime-500" />
            <span>Quests</span>
          </Link>
        </Button>
      </div>

      <Button asChild variant="glow" size="sm" className="font-semibold text-xs mt-4">
        <Link to="/" className="flex items-center gap-1.5">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return to Home</span>
        </Link>
      </Button>
    </div>
  );
};

export default NotFound;
