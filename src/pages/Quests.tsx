import React, { useState, useMemo } from "react";
import { useQuests } from "@/hooks/useQuests";
import { useFootprint } from "@/hooks/useFootprint";
import { calculateGlow } from "@/lib/glow";
import { calculateEquivalents } from "@/lib/formatters";
import { GlowMeter } from "@/components/glow/GlowMeter";
import { QuestCard } from "@/components/quests/QuestCard";
import { Category, QuestDifficulty, QuestStatus } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Compass,
  Flame,
  Trees,
  Car,
  Smartphone,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Filter,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type FilterStatus = "all" | QuestStatus;
type FilterCategory = "all" | Category;
type FilterDifficulty = "all" | QuestDifficulty;

export const Quests: React.FC = () => {
  const {
    quests,
    activeQuests,
    availableQuests,
    completedQuests,
    currentStreak,
    bestStreak,
    totalKgSaved,
    acceptQuest,
    completeQuest,
    skipQuest,
    resetQuests,
  } = useQuests();

  const { result } = useFootprint();

  // Filters state
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [categoryFilter, setCategoryFilter] = useState<FilterCategory>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<FilterDifficulty>("all");

  // Calculate current Glow state
  const glowState = useMemo(() => {
    return calculateGlow(
      totalKgSaved,
      currentStreak,
      result?.totalKgPerYear
    );
  }, [totalKgSaved, currentStreak, result?.totalKgPerYear]);

  // Calculate real-world physical equivalents
  const equivalents = useMemo(() => {
    return calculateEquivalents(totalKgSaved);
  }, [totalKgSaved]);

  // Filtered quests
  const filteredQuests = useMemo(() => {
    return quests.filter((q) => {
      if (statusFilter !== "all" && q.status !== statusFilter) return false;
      if (categoryFilter !== "all" && q.category !== categoryFilter) return false;
      if (difficultyFilter !== "all" && q.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [quests, statusFilter, categoryFilter, difficultyFilter]);

  // Handler for quest completion with celebratory feedback
  const handleCompleteQuest = (id: string) => {
    const target = quests.find((q) => q.id === id);
    if (!target) return;

    completeQuest(id);
    toast.success(`Quest Completed! +${target.kgSavedPerCompletion} kg CO₂e saved!`, {
      description: `Your Glow meter has brightened! Current Streak: ${currentStreak + 1} days 🔥`,
    });
  };

  const handleAcceptQuest = (id: string) => {
    acceptQuest(id);
    toast.info("Quest activated! Track your habit change and mark it complete when done.");
  };

  const handleSkipQuest = (id: string) => {
    skipQuest(id);
    toast.info("Quest returned to available pool.");
  };

  const handleReset = () => {
    if (window.confirm("Reset all quests and streaks to initial state?")) {
      resetQuests();
      toast.info("Quests and streaks reset.");
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* 1. HERO GLOW & IMPACT BANNER */}
      <div className="rounded-3xl border border-border/60 bg-gradient-to-b from-card/90 to-card/60 p-6 sm:p-8 backdrop-blur-md shadow-lg space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Glow Meter Widget */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <GlowMeter glowState={glowState} size="md" />
          </div>

          {/* Right: Overview & Streaks */}
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="glow" className="text-xs px-2.5 py-0.5 font-semibold">
                  <Sparkles className="h-3 w-3 mr-1" />
                  EcoQuest Glow Engine
                </Badge>
                {currentStreak > 0 && (
                  <Badge variant="warning" className="text-xs px-2.5 py-0.5 font-semibold flex items-center gap-1">
                    <Flame className="h-3 w-3 text-amber-500 fill-amber-500" />
                    <span>{currentStreak}-Day Active Streak!</span>
                  </Badge>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold font-heading text-foreground">
                Action Quests & Glow Meter
              </h1>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Complete verified sustainability quests to illuminate your Glow. Every quest logged prevents real greenhouse gas emissions from entering our atmosphere.
              </p>
            </div>

            {/* Streak & Quest Stats Grid */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-2xl border border-border/50 bg-card/40 space-y-0.5">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
                  Current Streak
                </span>
                <div className="flex items-baseline gap-1 text-xl sm:text-2xl font-black font-heading text-amber-500">
                  <Flame className="h-4 w-4 fill-amber-500" />
                  <span>{currentStreak}</span>
                  <span className="text-xs font-semibold text-muted-foreground">days</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl border border-border/50 bg-card/40 space-y-0.5">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
                  Best Streak
                </span>
                <div className="flex items-baseline gap-1 text-xl sm:text-2xl font-black font-heading text-foreground">
                  <span>{bestStreak}</span>
                  <span className="text-xs font-semibold text-muted-foreground">days</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 space-y-0.5">
                <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 uppercase tracking-wide">
                  Quests Done
                </span>
                <div className="flex items-baseline gap-1 text-xl sm:text-2xl font-black font-heading text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{completedQuests.length}</span>
                </div>
              </div>
            </div>

            {/* Reset / Action Options */}
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-muted-foreground">
                {activeQuests.length} quest{activeQuests.length === 1 ? "" : "s"} currently in progress
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="text-xs text-muted-foreground hover:text-foreground gap-1.5"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset Quests</span>
              </Button>
            </div>
          </div>
        </div>

        {/* 2. REAL-WORLD IMPACT SUMMARY BAR */}
        <div className="border-t border-border/50 pt-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Total Real-World Impact Achieved
            </h3>
            <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 font-heading">
              {totalKgSaved.toLocaleString("en-IN")} kg CO₂e Total Saved
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
              <CardContent className="p-3 flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
                  <Trees className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-base sm:text-lg font-bold font-heading text-foreground tabular-nums">
                    {equivalents.treesPerYear}
                  </div>
                  <p className="text-[10px] text-muted-foreground">Trees absorption (yr)</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
              <CardContent className="p-3 flex items-center gap-3">
                <div className="p-2 rounded-xl bg-teal-500/10 text-teal-500">
                  <Car className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-base sm:text-lg font-bold font-heading text-foreground tabular-nums">
                    {equivalents.kmDrivenPetrolCar.toLocaleString("en-IN")}
                  </div>
                  <p className="text-[10px] text-muted-foreground">Km petrol drive avoided</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
              <CardContent className="p-3 flex items-center gap-3">
                <div className="p-2 rounded-xl bg-lime-500/10 text-lime-500">
                  <Smartphone className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-base sm:text-lg font-bold font-heading text-foreground tabular-nums">
                    {equivalents.smartPhoneCharges.toLocaleString("en-IN")}
                  </div>
                  <p className="text-[10px] text-muted-foreground">Phones fully charged</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
              <CardContent className="p-3 flex items-center gap-3">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
                  <Flame className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-base sm:text-lg font-bold font-heading text-foreground tabular-nums">
                    {equivalents.lpgCylinders}
                  </div>
                  <p className="text-[10px] text-muted-foreground">LPG cylinders saved</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* 3. QUEST BOARD FILTER TABS */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-border/40">
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
            {[
              { id: "all" as FilterStatus, label: "All Quests", count: quests.length },
              { id: "active" as FilterStatus, label: "Active", count: activeQuests.length },
              { id: "available" as FilterStatus, label: "Available", count: availableQuests.length },
              { id: "completed" as FilterStatus, label: "Completed", count: completedQuests.length },
            ].map((tab) => {
              const isSelected = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={cn(
                    "flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-150 flex-shrink-0",
                    isSelected
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      "text-[10px] px-1.5 py-0.2 rounded-full font-bold",
                      isSelected ? "bg-white/20 text-white" : "bg-muted text-muted-foreground"
                    )}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Category & Difficulty Filters */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Category Filter */}
            <div className="flex items-center gap-1 text-xs">
              <Filter className="h-3.5 w-3.5 text-muted-foreground" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as FilterCategory)}
                className="bg-card border border-border/70 rounded-lg px-2.5 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-emerald-500"
                aria-label="Filter by category"
              >
                <option value="all">All Categories</option>
                <option value="transport">Transport</option>
                <option value="electricity">Home Energy</option>
                <option value="diet">Diet</option>
                <option value="travel">Travel</option>
              </select>
            </div>

            {/* Difficulty Filter */}
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as FilterDifficulty)}
              className="bg-card border border-border/70 rounded-lg px-2.5 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-emerald-500"
              aria-label="Filter by difficulty"
            >
              <option value="all">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        {/* 4. QUEST CARDS GRID */}
        {filteredQuests.length === 0 ? (
          <div className="p-12 text-center rounded-2xl border-2 border-dashed border-border/60 bg-card/30 space-y-2">
            <Compass className="h-8 w-8 text-muted-foreground mx-auto" />
            <h3 className="font-bold text-base text-foreground">No Quests Match Filters</h3>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              Try switching your status or category filters, or simulate new lifestyle changes to generate custom quests!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredQuests.map((quest) => (
              <QuestCard
                key={quest.id}
                quest={quest}
                onAccept={handleAcceptQuest}
                onComplete={handleCompleteQuest}
                onSkip={handleSkipQuest}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Quests;
