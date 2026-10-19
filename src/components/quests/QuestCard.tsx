import React, { useState } from "react";
import { Quest, Category, QuestDifficulty } from "@/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Car,
  Zap,
  Salad,
  Plane,
  CheckCircle2,
  Clock,
  TrendingDown,
  Info,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface QuestCardProps {
  quest: Quest;
  onAccept: (id: string) => void;
  onComplete: (id: string) => void;
  onSkip: (id: string) => void;
}

const CATEGORY_ICONS: Record<Category, React.ComponentType<{ className?: string }>> = {
  transport: Car,
  electricity: Zap,
  diet: Salad,
  travel: Plane,
};

const DIFFICULTY_VARIANTS: Record<QuestDifficulty, "eco" | "warning" | "glow"> = {
  easy: "eco",
  medium: "warning",
  hard: "glow",
};

export const QuestCard: React.FC<QuestCardProps> = ({
  quest,
  onAccept,
  onComplete,
  onSkip,
}) => {
  const [showTip, setShowTip] = useState(false);
  const Icon = CATEGORY_ICONS[quest.category];

  const isCompleted = quest.status === "completed";
  const isActive = quest.status === "active";
  const isAvailable = quest.status === "available";

  return (
    <Card
      className={cn(
        "flex flex-col justify-between border-2 transition-all duration-200 backdrop-blur-sm",
        isCompleted
          ? "border-emerald-500/40 bg-emerald-500/5 dark:bg-emerald-950/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
          : isActive
          ? "border-lime-500/50 bg-lime-500/5 dark:bg-lime-950/20 shadow-[0_0_20px_rgba(163,230,53,0.15)] ring-1 ring-lime-400/40"
          : "border-border/60 bg-card/70 hover:border-border hover:shadow-md"
      )}
    >
      <CardHeader className="space-y-3 pb-3">
        {/* Top Badges */}
        <div className="flex items-center justify-between">
          <Badge
            variant="outline"
            className="text-[11px] font-semibold capitalize flex items-center gap-1 py-0.5 px-2 bg-muted/40"
          >
            <Icon className="h-3 w-3" />
            <span>{quest.category}</span>
          </Badge>

          <div className="flex items-center gap-1.5">
            <Badge
              variant={DIFFICULTY_VARIANTS[quest.difficulty]}
              className="text-[10px] uppercase tracking-wide px-2 py-0"
            >
              {quest.difficulty}
            </Badge>

            {isCompleted && (
              <Badge variant="glow" className="text-[10px] px-2 py-0">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Done
              </Badge>
            )}

            {isActive && (
              <Badge variant="eco" className="text-[10px] px-2 py-0">
                <Sparkles className="h-3 w-3 mr-1" />
                Active
              </Badge>
            )}
          </div>
        </div>

        {/* Title and Description */}
        <div className="space-y-1">
          <CardTitle className="text-base font-bold font-heading text-foreground leading-snug">
            {quest.title}
          </CardTitle>
          <CardDescription className="text-xs leading-relaxed">
            {quest.description}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pt-0">
        {/* Metrics Banner */}
        <div className="flex items-center justify-between p-2.5 rounded-xl border border-border/50 bg-card/40 text-xs">
          <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-extrabold font-heading">
            <TrendingDown className="h-4 w-4" />
            <span>+{quest.kgSavedPerCompletion} kg CO₂e</span>
          </div>

          <div className="flex items-center gap-1 text-muted-foreground font-medium">
            <Clock className="h-3.5 w-3.5" />
            <span>{quest.durationDays} days</span>
          </div>
        </div>

        {/* Actionable Tip Expandable */}
        {quest.actionableTip && (
          <div className="rounded-xl border border-border/40 bg-muted/20 overflow-hidden text-xs">
            <button
              type="button"
              onClick={() => setShowTip((prev) => !prev)}
              className="w-full flex items-center justify-between p-2.5 text-muted-foreground hover:text-foreground font-semibold text-left"
              aria-expanded={showTip}
            >
              <span className="flex items-center gap-1.5 text-[11px]">
                <Info className="h-3.5 w-3.5 text-emerald-500" />
                Practical Tip
              </span>
              {showTip ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
            {showTip && (
              <div className="p-2.5 pt-0 text-[11px] text-muted-foreground leading-relaxed border-t border-border/20">
                {quest.actionableTip}
              </div>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-0">
        {/* Action Buttons based on Quest Status */}
        {isAvailable && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onAccept(quest.id)}
            className="w-full text-xs font-semibold hover:border-emerald-500 hover:bg-emerald-500/10"
          >
            Accept Quest
          </Button>
        )}

        {isActive && (
          <div className="w-full grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="glow"
              size="sm"
              onClick={() => onComplete(quest.id)}
              className="w-full text-xs font-bold"
            >
              Mark Complete
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onSkip(quest.id)}
              className="w-full text-xs text-muted-foreground hover:text-foreground"
            >
              Drop
            </Button>
          </div>
        )}

        {isCompleted && (
          <div className="w-full py-1 text-center text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-1.5">
            <CheckCircle2 className="h-4 w-4" />
            <span>Quest Completed!</span>
          </div>
        )}
      </CardFooter>
    </Card>
  );
};
