import { notFound } from "next/navigation";
import { Bot, CheckCircle2, Clock3, Sparkles, Trophy } from "lucide-react";
import { submitTaskAction } from "@/app/actions";
import { Badge } from "@/components/badge";
import { Button } from "@/components/button";
import { Field, inputClass } from "@/components/form-controls";
import { getAiQueue, getTaskDetail } from "@/lib/data";
import { formatMoney, splitBountyPot } from "@/lib/money";
import { deadlineLabel, timeAgo } from "@/lib/utils";
import type { Task, TaskWithSeller } from "@/lib/types";

export default async function TaskDetailPage({
  params,
  searchParams
}: {
  params: { id: string };
  searchParams?: { submitted?: string };
}) {
  const detail = await getTaskDetail(params.id);

  if (!detail) {
    notFound();
  }

  const { task, submissions } = detail;

  return (
    <div className="space-y-6">
      {searchParams?.submitted ? (
        <div className="rounded-xl border border-lemon/30 bg-lemon/10 p-4 text-sm text-lemon">
          Submission received. Standard and AI-assisted work is auto-reviewed and paid from escrow.
        </div>
      ) : null}
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <section className="space-y-6">
          <div>
            <p className="text-sm text-snow-dim">Browse / {task.category} / Task</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Badge>{task.category}</Badge>
              {task.type === "bounty" ? <Badge tone="fire">Bounty</Badge> : null}
              {task.type === "ai_assisted" ? <Badge tone="lemon">AI-assisted</Badge> : null}
              {task.is_boosted ? <Badge tone="lemon">Boosted</Badge> : null}
            </div>
            <h1 className="mt-4 max-w-3xl text-4xl font-medium tracking-tight">{task.title}</h1>
            <p className="mt-4 max-w-3xl leading-7 text-snow-dim">{task.description}</p>
          </div>

          {task.type === "standard" ? <StandardDetail task={task} /> : null}
          {task.type === "bounty" ? <BountyDetail task={task} submissions={submissions} /> : null}
          {task.type === "ai_assisted" ? <AiDetail task={task} /> : null}
        </section>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border border-midnight-3 bg-midnight-2 p-5">
            <p className="text-sm text-snow-dim">Posted by</p>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-dragon-fire/15 text-sm font-semibold text-dragon-fire">
                {task.seller.display_name.slice(0, 1)}
              </div>
              <div>
                <p className="font-medium">{task.seller.display_name}</p>
                <p className="text-xs text-snow-dim">42 tasks posted - 98% approval rate</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-midnight-3 bg-midnight-2 p-5">
            <p className="text-sm text-snow-dim">Payout</p>
            <p className="money mt-2 text-3xl font-semibold text-dragon-fire">
              {task.type === "bounty" ? formatMoney(task.payout_cents) : formatMoney(task.payout_cents)}
            </p>
            <p className="mt-1 text-sm text-snow-dim">
              {task.type === "bounty" ? "Total pot" : task.type === "ai_assisted" ? "Per queue item" : "Per completed slot"}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function StandardDetail({ task }: { task: TaskWithSeller }) {
  const remaining = Math.max(0, (task.slots_total ?? 0) - (task.slots_filled ?? 0));

  return (
    <div className="rounded-xl border border-midnight-3 bg-midnight-2 p-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Metric label="Slots left" value={`${remaining}/${task.slots_total}`} />
        <Metric label="Proof" value={task.proof_type ?? "Text"} />
        <Metric label="Auto-review" value="~2 sec" />
      </div>
      <form action={submitTaskAction} className="mt-6 space-y-4">
        <input type="hidden" name="taskId" value={task.id} />
        <Field label="Proof text">
          <textarea name="proofText" rows={4} placeholder="Describe what you completed." className={inputClass()} />
        </Field>
        <Field label="Proof URL">
          <input name="proofUrl" placeholder="https://..." className={inputClass()} />
        </Field>
        <Button type="submit">Claim and submit proof</Button>
      </form>
    </div>
  );
}

function BountyDetail({
  task,
  submissions
}: {
  task: TaskWithSeller;
  submissions: { id: string; doer: { display_name: string }; proof_url: string | null; submitted_at: string }[];
}) {
  const payouts = splitBountyPot(task.payout_cents, task.bounty_split ?? [100]);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-midnight-3 bg-midnight-2 p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <Metric label="Submissions" value={String(task.submissions_count)} />
          <Metric label="Deadline" value={deadlineLabel(task.bounty_deadline)} />
          <Metric label="Split" value={(task.bounty_split ?? [100]).join("/")} />
        </div>
        <div className="mt-5 flex flex-wrap gap-2 text-sm text-snow-dim">
          {payouts.map((amount, index) => (
            <span key={index} className="rounded-lg bg-midnight px-3 py-2">
              Rank {index + 1}: <span className="money text-dragon-fire">{formatMoney(amount)}</span>
            </span>
          ))}
        </div>
      </div>
      <div className="rounded-xl border border-midnight-3 bg-midnight-2 p-5">
        <h2 className="flex items-center gap-2 text-lg font-medium tracking-tight">
          <Trophy className="h-5 w-5 text-dragon-fire" />
          Live submissions
        </h2>
        <div className="mt-4 space-y-3">
          {submissions.slice(0, 4).map((submission) => (
            <div key={submission.id} className="rounded-lg border border-midnight-3 bg-midnight p-3 text-sm">
              <p className="font-medium">{submission.doer.display_name}</p>
              <p className="mt-1 text-snow-dim">{submission.proof_url ?? "No URL yet"} - {timeAgo(submission.submitted_at)}</p>
            </div>
          ))}
        </div>
        <form action={submitTaskAction} className="mt-6 space-y-4">
          <input type="hidden" name="taskId" value={task.id} />
          <Field label="Entry notes">
            <textarea name="proofText" rows={4} placeholder="Explain what you made." className={inputClass()} />
          </Field>
          <Field label="Submission URL">
            <input name="proofUrl" required placeholder="https://tiktok.com/..." className={inputClass()} />
          </Field>
          <Button type="submit">Submit your entry</Button>
        </form>
      </div>
    </div>
  );
}

async function AiDetail({ task }: { task: TaskWithSeller }) {
  const queue = await getAiQueue(task);
  const current = queue.find((item) => item.status === "open");
  const completed = queue.filter((item) => item.status === "completed").length;

  if (!current) {
    return (
      <div className="rounded-xl border border-midnight-3 bg-midnight-2 p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-lemon" />
        <h2 className="mt-4 text-2xl font-medium tracking-tight">Batch complete</h2>
        <p className="mt-2 text-sm text-snow-dim">Every item in this AI review queue has been submitted.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-midnight-3 bg-midnight-2 p-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-midnight-3 pb-5">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-medium tracking-tight">
            <Bot className="h-5 w-5 text-lemon" />
            {task.batch_label ?? task.title}
          </h2>
          <p className="mt-1 text-sm text-snow-dim">
            {completed} complete - {queue.length - completed} left - ~{task.expected_time_seconds ?? 30}s each
          </p>
        </div>
        <Badge tone="lemon">{formatMoney(task.payout_cents)} this task</Badge>
      </div>

      <div className="space-y-5">
        <Panel title="Context">{current.ai_context}</Panel>
        {current.ai_subtype === "judge" && Array.isArray(current.ai_input) ? (
          <JudgeForm task={current} />
        ) : current.ai_subtype === "edit" ? (
          <EditForm task={current} />
        ) : (
          <VerifyForm task={current} />
        )}
      </div>
    </div>
  );
}

function VerifyForm({ task }: { task: Task }) {
  return (
    <form action={submitTaskAction} className="space-y-5">
      <input type="hidden" name="taskId" value={task.id} />
      <Panel title="AI output">{String(task.ai_input ?? "")}</Panel>
      <div>
        <p className="text-sm font-medium text-snow">Does this output look factually correct?</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="rounded-lg border border-midnight-3 bg-midnight p-4 text-sm transition hover:border-dragon-fire/50">
            <input type="radio" name="aiVerdict" value="correct" required className="mr-2 accent-dragon-fire" />
            Correct
          </label>
          <label className="rounded-lg border border-midnight-3 bg-midnight p-4 text-sm transition hover:border-dragon-fire/50">
            <input type="radio" name="aiVerdict" value="incorrect" required className="mr-2 accent-dragon-fire" />
            Incorrect
          </label>
        </div>
      </div>
      <Field label="Notes">
        <textarea name="proofText" rows={3} placeholder="Optional explanation" className={inputClass()} />
      </Field>
      <Button type="submit">
        <Sparkles className="h-4 w-4" />
        Submit and next
      </Button>
    </form>
  );
}

function EditForm({ task }: { task: Task }) {
  return (
    <form action={submitTaskAction} className="space-y-5">
      <input type="hidden" name="taskId" value={task.id} />
      <Field label="Edit the AI draft">
        <textarea name="aiEdit" rows={8} required defaultValue={String(task.ai_input ?? "")} className={inputClass()} />
      </Field>
      <Button type="submit">Submit edit</Button>
    </form>
  );
}

function JudgeForm({ task }: { task: Task }) {
  const options = Array.isArray(task.ai_input) ? task.ai_input : [];

  return (
    <form action={submitTaskAction} className="space-y-5">
      <input type="hidden" name="taskId" value={task.id} />
      <div className="grid gap-3 md:grid-cols-2">
        {options.map((option, index) => (
          <label key={option} className="rounded-lg border border-midnight-3 bg-midnight p-4 text-sm transition hover:border-dragon-fire/50">
            <input type="radio" name="aiChoice" value={index} required className="mr-2 accent-dragon-fire" />
            {option}
          </label>
        ))}
      </div>
      <Button type="submit">Submit choice</Button>
    </form>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-snow-dim">{title}</p>
      <div className="rounded-lg border border-midnight-3 bg-midnight p-4 text-sm leading-6 text-snow">{children}</div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-midnight-3 bg-midnight p-4">
      <p className="text-xs text-snow-dim">{label}</p>
      <p className="mt-1 font-medium text-snow">{value}</p>
    </div>
  );
}
