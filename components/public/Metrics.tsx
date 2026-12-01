import { formatNumber } from "@/lib/format";
import type { BlogMetrics } from "@/types";

const DEFAULT_METRICS: BlogMetrics = {
  totalPosts: 0,
  totalReads: 0,
  totalTopics: 0,
  avgReadTime: 0,
};

export default function Metrics({
  stats = DEFAULT_METRICS,
}: {
  stats?: BlogMetrics;
}) {
  return (
    <section className="border-y border-border bg-panel/30 py-4 px-6 overflow-x-auto scrollbar-hide hidden md:block">
      <div className="max-w-[80rem] mx-auto flex justify-between gap-8 min-w-[700px]">
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="text-muted-foreground uppercase tracking-[1px]">
            PUBLISHED
          </div>
          <div className="text-neutral-950 dark:text-white font-medium flex items-baseline gap-1">
            {formatNumber(stats.totalPosts)}{" "}
            <span className="text-[10px] text-muted-foreground">articles</span>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="text-muted-foreground uppercase tracking-[1px]">
            TOTAL READS
          </div>
          <div className="text-neutral-950 dark:text-white font-medium flex items-baseline gap-1">
            {formatNumber(stats.totalReads)}{" "}
            <span className="text-[10px] text-muted-foreground">views</span>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="text-muted-foreground uppercase tracking-[1px]">
            TOPICS
          </div>
          <div className="text-neutral-950 dark:text-white font-medium flex items-baseline gap-1">
            {formatNumber(stats.totalTopics)}{" "}
            <span className="text-[10px] text-muted-foreground">tags</span>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="text-muted-foreground uppercase tracking-[1px]">
            AVG READ TIME
          </div>
          <div className="text-neutral-950 dark:text-white font-medium flex items-baseline gap-1">
            {stats.avgReadTime}{" "}
            <span className="text-[10px] text-muted-foreground">min</span>
          </div>
        </div>
      </div>
    </section>
  );
}
