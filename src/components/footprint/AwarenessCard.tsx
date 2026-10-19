import React from "react";
import { AWARENESS_FACTS, AwarenessFact } from "@/data/awarenessFacts";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, ExternalLink } from "lucide-react";
import { Category } from "@/types";

interface AwarenessCardProps {
  category?: Category;
  className?: string;
}

export const AwarenessCard: React.FC<AwarenessCardProps> = ({ category, className }) => {
  // Find fact for category, or fallback to random/first fact
  const fact: AwarenessFact =
    (category ? AWARENESS_FACTS.find((f) => f.category === category) : undefined) ??
    AWARENESS_FACTS[0];

  return (
    <Card className={`border border-border/60 bg-gradient-to-r from-card/80 to-card/50 backdrop-blur-sm ${className || ""}`}>
      <CardContent className="p-4 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-bold text-xs">
            <Lightbulb className="h-3.5 w-3.5" />
            <span>Did You Know?</span>
          </div>
          <Badge variant="outline" className="text-[10px] uppercase py-0 px-1.5">
            {fact.category}
          </Badge>
        </div>

        <h4 className="text-xs font-bold text-foreground">{fact.headline}</h4>
        <p className="text-xs text-muted-foreground leading-relaxed">{fact.fact}</p>

        <div className="flex items-center gap-1 text-[10px] text-muted-foreground/80 pt-1 border-t border-border/30">
          <span>Source: {fact.source} ({fact.year})</span>
          {fact.sourceUrl && (
            <a
              href={fact.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center ml-0.5"
            >
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
