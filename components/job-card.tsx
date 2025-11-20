"use client";

import { useState } from "react";
import { ExternalJob } from "@/lib/external-jobs";
import { triggerJob, JobResult } from "@/app/actions";
import { Play, Loader2, CheckCircle2, XCircle, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from "@/lib/utils";

interface JobCardProps {
  job: ExternalJob;
}

export function JobCard({ job }: JobCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<JobResult | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleTrigger = async () => {
    setIsLoading(true);
    setIsExpanded(false);
    try {
      const res = await triggerJob(job.url, job.token);
      setResult(res);
      // Auto-expand on error to show details
      if (!res.success) {
        setIsExpanded(true);
      }
    } catch (error) {
      console.error("Failed to trigger job", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="group relative flex flex-col rounded-lg border border-border bg-card p-4 transition-all hover:border-primary/20">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="font-medium leading-none tracking-tight text-foreground">
              {job.name}
            </h3>
            <span className={cn(
              "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
              job.category === 'maintenance' ? "bg-orange-500/10 text-orange-500 ring-orange-500/20" :
              job.category === 'data' ? "bg-blue-500/10 text-blue-500 ring-blue-500/20" :
              job.category === 'notifications' ? "bg-purple-500/10 text-purple-500 ring-purple-500/20" :
              "bg-zinc-500/10 text-zinc-500 ring-zinc-500/20"
            )}>
              {job.category}
            </span>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-1">
            {job.description}
          </p>
        </div>
        
        <button
          onClick={handleTrigger}
          disabled={isLoading}
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-md border transition-colors",
            isLoading 
              ? "border-muted bg-muted cursor-not-allowed" 
              : "border-border bg-background hover:bg-secondary hover:text-foreground"
          )}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          ) : (
            <Play className="h-3.5 w-3.5 fill-current" />
          )}
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-3 text-xs">
        <div className="flex items-center gap-2 text-muted-foreground">
          {result ? (
            <>
              {result.success ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
              ) : (
                <XCircle className="h-3.5 w-3.5 text-red-500" />
              )}
              <span className={result.success ? "text-green-500" : "text-red-500"}>
                {result.status}
              </span>
              <span className="text-border">|</span>
              <Clock className="h-3.5 w-3.5" />
              <span>{result.duration}ms</span>
            </>
          ) : (
            <span className="text-muted-foreground/50">Ready to run</span>
          )}
        </div>

        {result && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 text-muted-foreground hover:text-foreground"
          >
            {isExpanded ? "Hide" : "View"} Output
            {isExpanded ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
          </button>
        )}
      </div>

      {isExpanded && result && (
        <div className="mt-3 animate-in slide-in-from-top-2 fade-in duration-200">
          <div className="rounded-md bg-muted/50 p-3 font-mono text-[10px] text-muted-foreground overflow-x-auto">
            <pre>{JSON.stringify(result.data, null, 2)}</pre>
          </div>
        </div>
      )}
    </div>
  );
}
