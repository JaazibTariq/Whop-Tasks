import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { TaskCard } from "@/components/task-card";
import { getBrowseTasks, getGmvStats } from "@/lib/data";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";

const taskTabs = [
  { label: "All", value: "all" },
  { label: "Standard", value: "standard" },
  { label: "Bounty", value: "bounty" },
  { label: "AI-assisted", value: "ai_assisted" }
];

const categories = ["Social", "UGC", "App testing", "Surveys", "Affiliate", "Community", "AI Labels"];

export default async function BrowsePage({
  searchParams
}: {
  searchParams?: { type?: string; category?: string };
}) {
  const type = searchParams?.type ?? "all";
  const category = searchParams?.category;
  const [tasks, stats] = await Promise.all([getBrowseTasks(type, category), getGmvStats()]);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-midnight-3 bg-midnight-2 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-snow-dim">Paid out this week</p>
            <h1 className="money mt-1 text-4xl font-medium tracking-tight text-dragon-fire">{formatMoney(stats.cents)}</h1>
            <p className="mt-2 text-sm text-snow-dim">
              {stats.standard.toLocaleString()} standard - {stats.bounties.toLocaleString()} bounties -{" "}
              {stats.aiLabels.toLocaleString()} AI labels
            </p>
          </div>
          <Link href="/post" className="inline-flex items-center gap-2 text-sm font-medium text-snow hover:text-dragon-fire">
            Post work for the marketplace <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {taskTabs.map((tab) => (
            <Link
              key={tab.value}
              href={tab.value === "all" ? "/" : `/?type=${tab.value}`}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium text-snow-dim transition hover:bg-midnight-2 hover:text-snow",
                type === tab.value && "bg-midnight-2 text-snow ring-1 ring-dragon-fire/40"
              )}
            >
              {tab.label}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((item) => (
            <Link
              key={item}
              href={`/?${new URLSearchParams({
                ...(type !== "all" ? { type } : {}),
                category: item
              }).toString()}`}
              className={cn(
                "rounded-full border border-midnight-3 bg-midnight-2 px-3 py-1.5 text-xs font-medium text-snow-dim transition hover:border-dragon-fire/40 hover:text-snow",
                category === item && "border-dragon-fire/50 text-snow"
              )}
            >
              {item}
            </Link>
          ))}
        </div>
      </section>

      {tasks.length ? (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </section>
      ) : (
        <section className="rounded-xl border border-midnight-3 bg-midnight-2 p-10 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-dragon-fire" />
          <h2 className="mt-4 text-xl font-medium tracking-tight">No tasks in this view</h2>
          <p className="mt-2 text-sm text-snow-dim">Try another category or post fresh work for Daniel to fund.</p>
        </section>
      )}
    </div>
  );
}
