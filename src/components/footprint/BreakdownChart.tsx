import React, { useState } from "react";
import { CategoryBreakdown, Category } from "@/types";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, Eye, PieChart as PieChartIcon } from "lucide-react";

interface BreakdownChartProps {
  byCategory: CategoryBreakdown;
  categoryPercentages: CategoryBreakdown;
  totalKg: number;
}

interface ChartSlice {
  name: string;
  category: Category;
  value: number;
  percentage: number;
  color: string;
  emoji: string;
}

const CATEGORY_META: Record<
  Category,
  { label: string; color: string; emoji: string; description: string }
> = {
  transport: {
    label: "Transport",
    color: "#10b981", // Emerald
    emoji: "🚗",
    description: "Daily commute, fuel, and local transit",
  },
  electricity: {
    label: "Home Energy",
    color: "#f59e0b", // Amber
    emoji: "⚡",
    description: "Grid electricity, appliances, and lighting",
  },
  diet: {
    label: "Diet",
    color: "#84cc16", // Lime
    emoji: "🥗",
    description: "Agricultural, livestock, and food production",
  },
  travel: {
    label: "Travel",
    color: "#0ea5e9", // Sky
    emoji: "✈️",
    description: "Domestic/international flights & trains",
  },
};

export const BreakdownChart: React.FC<BreakdownChartProps> = ({
  byCategory,
  categoryPercentages,
  totalKg,
}) => {
  const [showTableView, setShowTableView] = useState(false);

  const categories: Category[] = ["transport", "electricity", "diet", "travel"];

  const data: ChartSlice[] = categories.map((cat) => ({
    name: CATEGORY_META[cat].label,
    category: cat,
    value: byCategory[cat],
    percentage: categoryPercentages[cat],
    color: CATEGORY_META[cat].color,
    emoji: CATEGORY_META[cat].emoji,
  }));

  return (
    <Card className="border-border/60 bg-card/60 backdrop-blur-sm shadow-md">
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <div className="space-y-1">
          <CardTitle className="text-xl font-heading font-bold flex items-center gap-2 text-foreground">
            <PieChartIcon className="h-5 w-5 text-emerald-500" />
            Emissions Breakdown by Category
          </CardTitle>
          <CardDescription>
            Categorical share of your annual {new Intl.NumberFormat("en-IN").format(totalKg)} kg CO₂e footprint.
          </CardDescription>
        </div>

        {/* View Toggle */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setShowTableView((prev) => !prev)}
          className="text-xs flex items-center gap-1.5"
          aria-label={showTableView ? "Switch to chart view" : "Switch to accessible table view"}
        >
          {showTableView ? (
            <>
              <Eye className="h-3.5 w-3.5" />
              Chart View
            </>
          ) : (
            <>
              <Table className="h-3.5 w-3.5" />
              Table View
            </>
          )}
        </Button>
      </CardHeader>

      <CardContent className="pt-2">
        {/* Screen reader accessible summary table (always present in DOM for assistive tech) */}
        <div className="sr-only">
          <table aria-label="Detailed emissions breakdown data">
            <thead>
              <tr>
                <th scope="col">Category</th>
                <th scope="col">Annual Emissions (kg CO₂e)</th>
                <th scope="col">Share of Total (%)</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.category}>
                  <td>{item.name}</td>
                  <td>{item.value.toLocaleString("en-IN")} kg</td>
                  <td>{item.percentage}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Visual View */}
        {showTableView ? (
          /* Accessible Table Alternative */
          <div className="overflow-x-auto my-4 rounded-xl border border-border/60">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground border-b border-border/60">
                <tr>
                  <th scope="col" className="px-4 py-3">Category</th>
                  <th scope="col" className="px-4 py-3">Emissions (kg CO₂e)</th>
                  <th scope="col" className="px-4 py-3">Share (%)</th>
                  <th scope="col" className="px-4 py-3 hidden sm:table-cell">Primary Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {data.map((item) => (
                  <tr key={item.category} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium flex items-center gap-2 text-foreground">
                      <span
                        className="h-3 w-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      <span aria-hidden="true">{item.emoji}</span>
                      {item.name}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold tabular-nums text-foreground">
                      {item.value.toLocaleString("en-IN")} kg
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold tabular-nums text-foreground">
                      {item.percentage}%
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground hidden sm:table-cell">
                      {CATEGORY_META[item.category].description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* Donut Chart View with Recharts */
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center py-4">
            {/* Donut Chart */}
            <div className="md:col-span-6 h-64 sm:h-72 w-full flex items-center justify-center relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={3}
                    aria-label="Category emissions donut chart"
                  >
                    {data.map((entry) => (
                      <Cell
                        key={`cell-${entry.category}`}
                        fill={entry.color}
                        stroke="transparent"
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: number) => [
                      `${val.toLocaleString("en-IN")} kg CO₂e (${totalKg > 0 ? ((val / totalKg) * 100).toFixed(1) : 0}%)`,
                      "Emissions",
                    ]}
                    contentStyle={{
                      backgroundColor: "rgba(17, 24, 39, 0.95)",
                      borderRadius: "12px",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      color: "#fff",
                      fontSize: "12px",
                      boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Center Donut Label */}
              <div
                className="absolute flex flex-col items-center justify-center pointer-events-none"
                aria-hidden="true"
              >
                <span className="text-2xl sm:text-3xl font-extrabold font-heading text-foreground">
                  {(totalKg / 1000).toFixed(1)}
                </span>
                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  t CO₂e Total
                </span>
              </div>
            </div>

            {/* Interactive Accessible Legend & Progress Bars */}
            <div className="md:col-span-6 space-y-3.5">
              {data.map((item) => (
                <div
                  key={item.category}
                  className="rounded-xl border border-border/50 bg-card/40 p-3 hover:border-border transition-all"
                >
                  <div className="flex items-center justify-between text-xs sm:text-sm font-semibold mb-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      <span aria-hidden="true">{item.emoji}</span>
                      <span className="text-foreground">{item.name}</span>
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-mono text-foreground tabular-nums">
                        {item.value.toLocaleString("en-IN")} kg
                      </span>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        ({item.percentage}%)
                      </span>
                    </div>
                  </div>

                  {/* Visual Bar */}
                  <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700 ease-out"
                      style={{
                        width: `${Math.min(100, item.percentage)}%`,
                        backgroundColor: item.color,
                      }}
                      role="none"
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    {CATEGORY_META[item.category].description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
