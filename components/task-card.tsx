import Link from "next/link";
import { ArrowRight, Bot, Clock3, Flame, Trophy } from "lucide-react";
import { Badge } from "@/components/badge";
import { formatMoney } from "@/lib/money";
import { deadlineLabel } from "@/lib/utils";
import type { TaskWithSeller } from "@/lib/types";

export function TaskCard({ task }: { task: TaskWithSeller }) {
  if (task.type === "bounty") {
    return <BountyCard task={task} />;
  }

  if (task.type === "ai_assisted") {
    return <AiCard task={task} />;
  }

  return <StandardCard task={task} />;
}

function CardShell({ task, children }: { task: TaskWithSeller; children: React.ReactNode }) {
  return (
    <Link
      href={`/tasks/${task.id}`}
      className="group flex min-h-72 flex-col rounded-xl border border-midnight-3 bg-midnight-2 p-5 transition hover:-translate-y-0.5 hover:border-dragon-fire/50 hover:shadow-glow"
    >
      {children}
    </Link>
  );
}

function StandardCard({ task }: { task: TaskWithSeller }) {
  const left = Math.max(0, (task.slots_total ?? 0) - (task.slots_filled ?? 0));

  return (
    <CardShell task={task}>
      <div className="flex items-center justify-between gap-2">
        <Badge>{task.category}</Badge>
        {task.is_boosted ? <Badge tone="lemon">Boosted</Badge> : null}
      </div>
      <h2 className="mt-5 text-xl font-medium tracking-tight text-snow">{task.title}</h2>
      <p className="mt-3 text-sm text-snow-dim">Quick {task.proof_type ?? "text"} proof - ~2 min</p>
      <div className="mt-auto border-t border-midnight-3 pt-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="money text-lg font-semibold text-dragon-fire">{formatMoney(task.payout_cents)} per slot</p>
            <p className="text-sm text-snow-dim">
              {left} of {task.slots_total} left
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-snow group-hover:text-dragon-fire">
            Claim <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </CardShell>
  );
}

function BountyCard({ task }: { task: TaskWithSeller }) {
  return (
    <CardShell task={task}>
      <div className="flex items-center justify-between gap-2">
        <Badge>{task.category}</Badge>
        <Badge tone="fire">
          <Trophy className="mr-1 h-3.5 w-3.5" />
          Bounty
        </Badge>
      </div>
      <h2 className="mt-5 text-xl font-medium tracking-tight text-snow">{task.title}</h2>
      <p className="mt-3 flex items-center gap-2 text-sm text-snow-dim">
        <Clock3 className="h-4 w-4" />
        {task.submissions_count} submissions - {deadlineLabel(task.bounty_deadline)}
      </p>
      <div className="mt-auto border-t border-midnight-3 pt-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="money text-lg font-semibold text-dragon-fire">{formatMoney(task.payout_cents)} pot</p>
            <p className="text-sm text-snow-dim">{(task.bounty_split ?? [100]).join("/")} split</p>
          </div>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-snow group-hover:text-dragon-fire">
            Submit <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </CardShell>
  );
}

function AiCard({ task }: { task: TaskWithSeller }) {
  const left = task.open_batch_count ?? 1;
  const total = task.batch_total_count ?? left;

  return (
    <CardShell task={task}>
      <div className="flex items-center justify-between gap-2">
        <Badge>{task.category}</Badge>
        <Badge tone="lemon">
          <Bot className="mr-1 h-3.5 w-3.5" />
          AI-assisted
        </Badge>
      </div>
      <h2 className="mt-5 text-xl font-medium tracking-tight text-snow">{task.title}</h2>
      <p className="mt-3 text-sm text-snow-dim">
        ~{task.expected_time_seconds ?? 30}s each - {formatMoney(task.payout_cents)} per item
      </p>
      <div className="mt-auto border-t border-midnight-3 pt-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm text-snow-dim">
              {left} of {total} left
            </p>
            <p className="money text-lg font-semibold text-dragon-fire">Up to {formatMoney(left * task.payout_cents)}</p>
          </div>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-snow group-hover:text-dragon-fire">
            Start queue <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </CardShell>
  );
}
