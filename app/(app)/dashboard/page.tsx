import { approveSubmissionAction, judgeBountyAction, rejectSubmissionAction } from "@/app/actions";
import { Badge } from "@/components/badge";
import { Button } from "@/components/button";
import { getCurrentProfile, getDashboardTasks } from "@/lib/data";
import { formatMoney } from "@/lib/money";
import { deadlineLabel, timeAgo } from "@/lib/utils";
import type { DashboardTask, SubmissionWithDoer } from "@/lib/types";

export default async function DashboardPage() {
  const profile = await getCurrentProfile();
  const tasks = await getDashboardTasks(profile.id);
  const active = tasks.filter((task) => task.status === "open").length;
  const pending = tasks.reduce(
    (sum, task) => sum + task.submissions.filter((submission) => submission.status === "pending").length,
    0
  );
  const completed = tasks.filter((task) => task.status === "completed").length;
  const totalSpent = tasks.reduce((sum, task) => {
    if (task.type === "standard") {
      return sum + task.payout_cents * (task.slots_filled ?? 0);
    }

    if (task.type === "ai_assisted") {
      return sum + task.payout_cents * (task.batch_completed_count ?? 0);
    }

    return sum + (task.status === "completed" ? task.payout_cents : 0);
  }, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-medium tracking-tight">Dashboard for {profile.display_name}</h1>
        <p className="mt-2 text-sm text-snow-dim">Review submissions, rank bounties, and track funded work.</p>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Active tasks" value={String(active)} />
        <Stat label="Pending review" value={String(pending)} />
        <Stat label="Completed" value={String(completed)} />
        <Stat label="Total spent" value={formatMoney(totalSpent)} />
      </section>

      <section className="space-y-4">
        {tasks.length ? (
          tasks.map((task) => <TaskRow key={task.id} task={task} />)
        ) : (
          <div className="rounded-xl border border-midnight-3 bg-midnight-2 p-8 text-center">
            <h2 className="text-xl font-medium tracking-tight">No posted tasks for this role</h2>
            <p className="mt-2 text-sm text-snow-dim">Switch to Daniel to see the seller workflow.</p>
          </div>
        )}
      </section>
    </div>
  );
}

function TaskRow({ task }: { task: DashboardTask }) {
  return (
    <article className="rounded-xl border border-midnight-3 bg-midnight-2 p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap gap-2">
            <Badge>{task.category}</Badge>
            <Badge tone={task.type === "ai_assisted" ? "lemon" : task.type === "bounty" ? "fire" : "default"}>
              {task.type.replace("_", "-")}
            </Badge>
          </div>
          <h2 className="mt-3 text-xl font-medium tracking-tight">{task.title}</h2>
          <p className="mt-1 text-sm text-snow-dim">{task.description}</p>
        </div>
        <span className="rounded-full border border-midnight-3 bg-midnight px-3 py-1 text-xs uppercase tracking-[0.12em] text-snow-dim">
          {task.status}
        </span>
      </div>

      {task.type === "standard" ? <StandardReview task={task} /> : null}
      {task.type === "bounty" ? <BountyReview task={task} /> : null}
      {task.type === "ai_assisted" ? <AiSummary task={task} /> : null}
    </article>
  );
}

function StandardReview({ task }: { task: DashboardTask }) {
  const pending = task.submissions.filter((submission) => submission.status === "pending");

  return (
    <div className="mt-5 border-t border-midnight-3 pt-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <MiniMetric label="Submitted" value={String(task.slots_filled ?? 0)} />
        <MiniMetric label="Slots left" value={String(Math.max(0, (task.slots_total ?? 0) - (task.slots_filled ?? 0)))} />
        <MiniMetric label="Payout" value={formatMoney(task.payout_cents)} />
      </div>
      <SubmissionList submissions={pending} />
    </div>
  );
}

function BountyReview({ task }: { task: DashboardTask }) {
  const openSubmissions = task.submissions.filter((submission) => submission.rank === null);

  return (
    <div className="mt-5 border-t border-midnight-3 pt-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <MiniMetric label="Submissions" value={String(task.submissions.length)} />
        <MiniMetric label="Deadline" value={deadlineLabel(task.bounty_deadline)} />
        <MiniMetric label="Pot" value={formatMoney(task.payout_cents)} />
      </div>
      {openSubmissions.length ? (
        <form action={judgeBountyAction} className="mt-5 space-y-4 rounded-lg border border-midnight-3 bg-midnight p-4">
          <input type="hidden" name="taskId" value={task.id} />
          <p className="text-sm font-medium">Pick winners and release the bounty pot</p>
          <div className="grid gap-3 md:grid-cols-3">
            {[1, 2, 3].slice(0, task.bounty_winners_count ?? 1).map((rank) => (
              <label key={rank} className="space-y-2 text-sm">
                <span className="text-snow-dim">Rank {rank}</span>
                <select name={`winner${rank}`} className="w-full rounded-lg border border-midnight-3 bg-midnight-2 px-3 py-2 text-snow outline-none">
                  <option value="">Choose submission</option>
                  {openSubmissions.map((submission) => (
                    <option key={submission.id} value={submission.id}>
                      {submission.doer.display_name}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <div className="space-y-3">
            {openSubmissions.map((submission) => (
              <SubmissionPreview key={submission.id} submission={submission} />
            ))}
          </div>
          <Button type="submit">Finalize ranking and pay out {formatMoney(task.payout_cents)}</Button>
        </form>
      ) : (
        <p className="mt-4 text-sm text-snow-dim">This bounty has already been judged.</p>
      )}
    </div>
  );
}

function AiSummary({ task }: { task: DashboardTask }) {
  const total = task.batch_total_count ?? 1;
  const completed = task.batch_completed_count ?? 0;

  return (
    <div className="mt-5 border-t border-midnight-3 pt-5">
      <div className="grid gap-3 sm:grid-cols-4">
        <MiniMetric label="Complete" value={`${completed}/${total}`} />
        <MiniMetric label="Agreement" value="97%" />
        <MiniMetric label="Avg time" value={`${task.batch_average_seconds ?? 30}s`} />
        <MiniMetric label="Spend" value={formatMoney(completed * task.payout_cents)} />
      </div>
      <div className="mt-5 rounded-lg border border-midnight-3 bg-midnight p-4 text-sm text-snow-dim">
        Results are stored as submissions and can be exported as CSV in the production integration.
      </div>
    </div>
  );
}

function SubmissionList({ submissions }: { submissions: SubmissionWithDoer[] }) {
  if (!submissions.length) {
    return <p className="mt-4 text-sm text-snow-dim">No pending submissions.</p>;
  }

  return (
    <div className="mt-5 space-y-3">
      {submissions.map((submission) => (
        <div key={submission.id} className="rounded-lg border border-midnight-3 bg-midnight p-4">
          <SubmissionPreview submission={submission} />
          <div className="mt-3 flex flex-wrap gap-2">
            <form action={approveSubmissionAction}>
              <input type="hidden" name="submissionId" value={submission.id} />
              <Button type="submit" className="h-9">
                Approve
              </Button>
            </form>
            <form action={rejectSubmissionAction}>
              <input type="hidden" name="submissionId" value={submission.id} />
              <Button type="submit" variant="secondary" className="h-9">
                Reject
              </Button>
            </form>
          </div>
        </div>
      ))}
    </div>
  );
}

function SubmissionPreview({ submission }: { submission: SubmissionWithDoer }) {
  return (
    <div className="text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium">{submission.doer.display_name}</p>
        <p className="text-xs text-snow-dim">{timeAgo(submission.submitted_at)}</p>
      </div>
      <p className="mt-1 text-snow-dim">{submission.proof_url ?? submission.proof_text ?? submission.ai_rationale ?? "No notes"}</p>
      {submission.auto_review_status === "approved" ? (
        <p className="mt-2 text-xs text-lemon">
          AI-verified - {submission.auto_review_confidence ?? 94}% confidence
        </p>
      ) : null}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-midnight-3 bg-midnight-2 p-5">
      <p className="text-sm text-snow-dim">{label}</p>
      <p className="money mt-2 text-2xl font-semibold text-dragon-fire">{value}</p>
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-midnight-3 bg-midnight p-4">
      <p className="text-xs text-snow-dim">{label}</p>
      <p className="money mt-1 font-medium text-snow">{value}</p>
    </div>
  );
}
