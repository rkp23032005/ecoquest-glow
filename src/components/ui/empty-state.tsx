import * as React from "react";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { Button, ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick?: () => void;
    href?: string;
    variant?: ButtonProps["variant"];
  };
}

export const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ icon: Icon = Sparkles, title, description, action, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-col items-center justify-center text-center p-8 sm:p-12 rounded-2xl border border-dashed border-border/70 bg-card/40 backdrop-blur-sm max-w-md mx-auto space-y-4",
          className
        )}
        {...props}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 shadow-[0_0_20px_rgba(163,230,53,0.15)]">
          <Icon className="h-7 w-7" aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <h3 className="text-lg font-bold tracking-tight text-foreground">{title}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">{description}</p>
        </div>

        {action && (
          <div className="pt-2">
            {action.href ? (
              <Button asChild variant={action.variant || "glow"} size="sm">
                <Link to={action.href}>{action.label}</Link>
              </Button>
            ) : (
              <Button
                variant={action.variant || "glow"}
                size="sm"
                onClick={action.onClick}
              >
                {action.label}
              </Button>
            )}
          </div>
        )}
      </div>
    );
  }
);

EmptyState.displayName = "EmptyState";
