import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFootprint } from "@/hooks/useFootprint";
import { computeOpportunities } from "@/lib/opportunities";
import {
  generateSummaryJSON,
  generateSummaryText,
  downloadFile,
} from "@/lib/exportSummary";
import { StatCardRow } from "@/components/footprint/StatCardRow";
import { BreakdownChart } from "@/components/footprint/BreakdownChart";
import { ComparisonBar } from "@/components/footprint/ComparisonBar";
import { OpportunitiesSection } from "@/components/footprint/OpportunitiesSection";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Download,
  Printer,
  FileText,
  FileCode,
  RotateCcw,
  Sliders,
  ChevronDown,
  Calculator as CalcIcon,
} from "lucide-react";

export const Results: React.FC = () => {
  const navigate = useNavigate();
  const { habits, result, equivalents, hasData } = useFootprint();
  const [isExporting, setIsExporting] = useState(false);

  // Compute top 3 reduction opportunities from user's habits via applyScenario
  const opportunities = useMemo(() => {
    if (!habits) return [];
    return computeOpportunities(habits, 3);
  }, [habits]);

  // Handle Empty State (no questionnaire data yet)
  if (!hasData || !result || !equivalents || !habits) {
    return (
      <div className="py-16 px-4 max-w-xl mx-auto">
        <EmptyState
          icon={CalcIcon}
          title="No Footprint Data Yet"
          description="You haven't completed the carbon footprint questionnaire yet. Answer a few questions about your commute, energy, and diet to calculate your score."
          action={{
            label: "Calculate My Footprint",
            onClick: () => navigate("/calculator"),
            variant: "glow",
          }}
        />
      </div>
    );
  }

  // Export handlers
  const handleDownloadJSON = () => {
    setIsExporting(true);
    try {
      const jsonStr = generateSummaryJSON(habits, result, equivalents, opportunities);
      downloadFile(jsonStr, "ecoquest-footprint-summary.json", "application/json");
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadText = () => {
    setIsExporting(true);
    try {
      const textStr = generateSummaryText(habits, result, equivalents, opportunities);
      downloadFile(textStr, "ecoquest-footprint-summary.txt", "text/plain");
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Top Action & Navigation Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2 border-b border-border/40 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-foreground">
            Your Carbon Footprint Results
          </h1>
          <p className="text-sm text-muted-foreground">
            Comprehensive greenhouse gas inventory based on your inputs and Indian emission factors.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Recalculate / Edit Answers */}
          <Button
            asChild
            variant="outline"
            size="sm"
            className="text-xs font-semibold gap-1.5"
          >
            <Link to="/calculator">
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Edit Answers</span>
            </Link>
          </Button>

          {/* Download Summary Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                disabled={isExporting}
                className="text-xs font-semibold gap-1.5 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download Summary</span>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={handlePrint} className="text-xs gap-2 cursor-pointer">
                <Printer className="h-3.5 w-3.5 text-muted-foreground" />
                <span>Print / Save as PDF</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDownloadText} className="text-xs gap-2 cursor-pointer">
                <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                <span>Text Summary (.txt)</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDownloadJSON} className="text-xs gap-2 cursor-pointer">
                <FileCode className="h-3.5 w-3.5 text-muted-foreground" />
                <span>Raw Data (.json)</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Try What-if Simulator CTA */}
          <Button
            asChild
            variant="glow"
            size="sm"
            className="text-xs font-bold gap-1.5 shadow-md"
          >
            <Link to="/simulator">
              <Sliders className="h-3.5 w-3.5" />
              <span>What-If Simulator</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* 1. Headline Hero Number & StatCard Row */}
      <StatCardRow result={result} equivalents={equivalents} />

      {/* 2. Visual Analytics Grid: Breakdown Chart & Comparison Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BreakdownChart
          byCategory={result.byCategory}
          categoryPercentages={result.categoryPercentages}
          totalKg={result.totalKgPerYear}
        />
        <ComparisonBar comparison={result.comparison} />
      </div>

      {/* 3. Top 3 Reduction Opportunities (derived from applyScenario) */}
      <OpportunitiesSection opportunities={opportunities} />

      {/* 4. Next Step Navigation Card */}
      <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-card to-lime-500/10 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="font-bold font-heading text-lg text-foreground">
            Ready to reduce your footprint?
          </h3>
          <p className="text-sm text-muted-foreground max-w-xl">
            Simulate interactive lifestyle changes with real-time sliders or complete high-impact EcoQuests to brighten your Glow meter.
          </p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <Button asChild variant="outline" size="sm">
            <Link to="/quests">Explore Quests</Link>
          </Button>
          <Button asChild variant="glow" size="sm" className="font-bold">
            <Link to="/simulator">Open Simulator</Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Results;
