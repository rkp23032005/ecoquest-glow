import React from "react";

export const PageSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl mx-auto py-8 animate-pulse" aria-busy="true" aria-label="Loading page content">
      {/* Top Banner Skeleton */}
      <div className="space-y-3">
        <div className="h-6 w-36 bg-muted/60 rounded-full" />
        <div className="h-10 w-3/4 max-w-md bg-muted/70 rounded-xl" />
        <div className="h-4 w-1/2 bg-muted/50 rounded-lg" />
      </div>

      {/* Main Content Skeleton Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        <div className="h-48 rounded-2xl bg-muted/40 border border-border/40" />
        <div className="h-48 rounded-2xl bg-muted/40 border border-border/40" />
        <div className="h-48 rounded-2xl bg-muted/40 border border-border/40" />
      </div>

      <div className="h-64 rounded-3xl bg-muted/30 border border-border/40" />
    </div>
  );
};
