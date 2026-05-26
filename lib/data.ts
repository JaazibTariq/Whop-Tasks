import "server-only";

import { cookies } from "next/headers";
import { generateReviewRationale } from "@/lib/ai-review";
import { getDemoStore, type DemoStore } from "@/lib/demo-data";
import { DANIEL_ID, JAAZIB_ID, WHOP_ID } from "@/lib/demo-users";
import { feeForAmount, splitBountyPot } from "@/lib/money";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type {
  AiSubtype,
  DashboardTask,
  Profile,
  ProofType,
  Submission,
  SubmissionWithDoer,
  Task,
  TaskType,
  TaskWithSeller,
  Transaction
} from "@/lib/types";
import { nowIso } from "@/lib/utils";

type CreateTaskInput =
  | {
      type: "standard";
      title: string;
      description: string;
      category: string;
      payoutCents: number;
      slotsTotal: number;
      proofType: ProofType;
      isBoosted?: boolean;
    }
  | {
      type: "bounty";
      title: string;
      description: string;
      category: string;
      potCents: number;
      winnersCount: 1 | 3;
      split: number[];
      deadline: string;
    }
  | {
      type: "ai_assisted";
      title: string;
      description: string;
      category: string;
      subtype: AiSubtype;
      context: string;
      model: string;
      inputs: string[];
      payoutCents: number;
      expectedSeconds: number;
      reviewersRequired: number;
    };

type SubmitInput = {
  taskId: string;
  proofText?: string;
  proofUrl?: string;
  aiVerdict?: "correct" | "incorrect";
  aiEdit?: string;
  aiChoice?: number;
};

export async function getCurrentProfile() {
  const store = await loadStore();
  const cookieId = cookies().get("demo_user_id")?.value;
  const activeId = process.env.DEMO_MODE === "false" ? cookieId : cookieId || JAAZIB_ID;

  return findProfile(store, activeId || JAAZIB_ID) ?? findProfile(store, JAAZIB_ID)!;
}

export async function getBrowseTasks(filterType?: string, category?: string) {
  const store = await loadStore();
  const visible = store.tasks
    .filter((task) => task.status === "open")
    .filter((task) => (filterType && filterType !== "all" ? task.type === filterType : true))
    .filter((task) => (category ? task.category.toLowerCase() === category.toLowerCase() : true));
  const grouped = new Map<string, Task>();

  for (const task of visible) {
    const key = task.type === "ai_assisted" && task.batch_id ? task.batch_id : task.id;

    if (!grouped.has(key)) {
      grouped.set(key, task);
    }
  }

  return Array.from(grouped.values())
    .map((task) => attachSeller(store, task))
    .sort((a, b) => Number(b.is_boosted) - Number(a.is_boosted) || Date.parse(b.created_at) - Date.parse(a.created_at));
}

export async function getGmvStats() {
  const store = await loadStore();
  const payoutTransactions = store.transactions.filter((transaction) => transaction.type === "payout");
  const seededGmv = payoutTransactions.reduce((sum, transaction) => sum + Math.max(0, transaction.amount_cents), 0);

  return {
    cents: Math.max(1_284_700, seededGmv),
    standard: 4201,
    bounties: 127,
    aiLabels: 8519
  };
}

export async function getTaskDetail(taskId: string) {
  const store = await loadStore();
  const task = store.tasks.find((item) => item.id === taskId);

  if (!task) {
    return null;
  }

  return {
    task: attachSeller(store, task),
    submissions: submissionsForTask(store, task).map((submission) => attachDoer(store, submission))
  };
}

export async function getAiQueue(task: Task) {
  const store = await loadStore();

  if (task.type !== "ai_assisted" || !task.batch_id) {
    return [];
  }

  return store.tasks
    .filter((item) => item.batch_id === task.batch_id)
    .sort((a, b) => a.id.localeCompare(b.id));
}

export async function getDashboardTasks(sellerId: string) {
  const store = await loadStore();
  const tasks = store.tasks.filter((task) => task.seller_id === sellerId);
  const grouped = new Map<string, Task>();

  for (const task of tasks) {
    const key = task.type === "ai_assisted" && task.batch_id ? task.batch_id : task.id;

    if (!grouped.has(key)) {
      grouped.set(key, task);
    }
  }

  return Array.from(grouped.values()).map((task): DashboardTask => {
    const batchTasks =
      task.type === "ai_assisted" && task.batch_id
        ? store.tasks.filter((item) => item.batch_id === task.batch_id)
        : [task];
    const submissions = batchTasks
      .flatMap((item) => submissionsForTask(store, item))
      .map((submission) => attachDoer(store, submission));

    return {
      ...attachSeller(store, task),
      submissions,
      batch_completed_count: batchTasks.filter((item) => item.status === "completed").length,
      batch_average_seconds: task.expected_time_seconds ?? undefined
    };
  });
}

export async function getWallet(profileId: string) {
  const store = await loadStore();
  const profile = findProfile(store, profileId)!;
  const transactions = store.transactions
    .filter((transaction) => transaction.user_id === profileId)
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));

  return {
    profile,
    transactions
  };
}

export async function createTaskForCurrentProfile(input: CreateTaskInput) {
  const store = await loadStore();
  const current = await getCurrentProfile();
  const seller = findProfile(store, current.id)!;
  const now = nowIso();
  const createdTasks: Task[] = [];
  const transactions: Transaction[] = [];
  let escrowCents = 0;

  if (input.type === "standard") {
    const feePerSlot = feeForAmount(input.payoutCents, "standard");
    escrowCents = (input.payoutCents + feePerSlot) * input.slotsTotal;
    createdTasks.push({
      id: crypto.randomUUID(),
      seller_id: seller.id,
      type: "standard",
      title: input.title,
      description: input.description,
      category: input.category,
      payout_cents: input.payoutCents,
      fee_cents: feePerSlot,
      slots_total: input.slotsTotal,
      slots_filled: 0,
      proof_type: input.proofType,
      bounty_winners_count: null,
      bounty_split: null,
      bounty_deadline: null,
      ai_subtype: null,
      ai_input: null,
      ai_context: null,
      ai_model: null,
      expected_time_seconds: null,
      batch_id: null,
      batch_label: null,
      reviewers_required: 1,
      status: "open",
      is_boosted: Boolean(input.isBoosted),
      created_at: now
    });
  }

  if (input.type === "bounty") {
    const fee = feeForAmount(input.potCents, "bounty");
    escrowCents = input.potCents + fee;
    createdTasks.push({
      id: crypto.randomUUID(),
      seller_id: seller.id,
      type: "bounty",
      title: input.title,
      description: input.description,
      category: input.category,
      payout_cents: input.potCents,
      fee_cents: fee,
      slots_total: null,
      slots_filled: null,
      proof_type: "url",
      bounty_winners_count: input.winnersCount,
      bounty_split: input.split,
      bounty_deadline: input.deadline,
      ai_subtype: null,
      ai_input: null,
      ai_context: null,
      ai_model: null,
      expected_time_seconds: null,
      batch_id: null,
      batch_label: null,
      reviewers_required: 1,
      status: "open",
      is_boosted: false,
      created_at: now
    });
  }

  if (input.type === "ai_assisted") {
    const batchId = crypto.randomUUID();
    const feePerItem = feeForAmount(input.payoutCents * input.reviewersRequired, "ai_assisted");
    escrowCents = (input.payoutCents * input.reviewersRequired + feePerItem) * input.inputs.length;

    for (const item of input.inputs) {
      createdTasks.push({
        id: crypto.randomUUID(),
        seller_id: seller.id,
        type: "ai_assisted",
        title: input.title,
        description: input.description,
        category: input.category,
        payout_cents: input.payoutCents,
        fee_cents: feePerItem,
        slots_total: null,
        slots_filled: null,
        proof_type: null,
        bounty_winners_count: null,
        bounty_split: null,
        bounty_deadline: null,
        ai_subtype: input.subtype,
        ai_input: input.subtype === "judge" ? item.split("|").map((part) => part.trim()).filter(Boolean) : item,
        ai_context: input.context,
        ai_model: input.model,
        expected_time_seconds: input.expectedSeconds,
        batch_id: batchId,
        batch_label: input.title,
        reviewers_required: input.reviewersRequired,
        status: "open",
        is_boosted: false,
        created_at: now
      });
    }
  }

  const updatedSeller = {
    ...seller,
    balance_cents: seller.balance_cents - escrowCents,
    escrow_cents: seller.escrow_cents + escrowCents
  };
  transactions.push(makeTransaction(seller.id, "escrow_hold", -escrowCents, createdTasks[0]?.id ?? null, `Escrow hold: ${input.title}`));

  await persistProfiles([updatedSeller]);
  await persistTasks(createdTasks);
  await persistTransactions(transactions);

  return createdTasks[0]?.id;
}

export async function submitTaskForCurrentProfile(input: SubmitInput) {
  const store = await loadStore();
  const current = await getCurrentProfile();
  const task = store.tasks.find((item) => item.id === input.taskId);

  if (!task) {
    throw new Error("Task not found.");
  }

  const submission: Submission = {
    id: crypto.randomUUID(),
    task_id: task.id,
    doer_id: current.id,
    proof_text: input.proofText ?? null,
    proof_url: input.proofUrl ?? null,
    ai_verdict: input.aiVerdict ?? null,
    ai_edit: input.aiEdit ?? null,
    ai_choice: input.aiChoice ?? null,
    ai_rationale: input.proofText ?? null,
    status: "pending",
    auto_review_status: "pending",
    auto_review_reason: null,
    auto_review_confidence: null,
    manual_override: false,
    rank: null,
    payout_cents: null,
    submitted_at: nowIso(),
    reviewed_at: null
  };

  await persistSubmissions([submission]);

  if (task.type === "bounty") {
    return submission.id;
  }

  await approveSubmission(submission.id, false);
  return submission.id;
}

export async function approveSubmission(submissionId: string, manualOverride = true) {
  const store = await loadStore();
  const submission = store.submissions.find((item) => item.id === submissionId);

  if (!submission || submission.status === "approved") {
    return;
  }

  const task = store.tasks.find((item) => item.id === submission.task_id);

  if (!task) {
    throw new Error("Task not found for submission.");
  }

  const seller = findProfile(store, task.seller_id)!;
  const doer = findProfile(store, submission.doer_id)!;
  const house = findProfile(store, WHOP_ID)!;
  const rationale = generateReviewRationale(task, submission);
  const payout = task.payout_cents;
  const fee = task.fee_cents;
  const updatedSubmission: Submission = {
    ...submission,
    status: "approved",
    auto_review_status: "approved",
    auto_review_reason: rationale.reason,
    auto_review_confidence: rationale.confidence,
    manual_override: manualOverride,
    payout_cents: payout,
    reviewed_at: nowIso()
  };
  const updatedTask: Task = {
    ...task,
    status:
      task.type === "ai_assisted" ||
      (task.type === "standard" && (task.slots_filled ?? 0) + 1 >= (task.slots_total ?? 1))
        ? "completed"
        : task.status,
    slots_filled: task.type === "standard" ? (task.slots_filled ?? 0) + 1 : task.slots_filled
  };

  await persistSubmissions([updatedSubmission]);
  await persistTasks([updatedTask]);
  await persistProfiles([
    { ...doer, balance_cents: doer.balance_cents + payout, pending_cents: Math.max(0, doer.pending_cents - payout) },
    { ...seller, escrow_cents: Math.max(0, seller.escrow_cents - payout - fee) },
    { ...house, balance_cents: house.balance_cents + fee }
  ]);
  await persistTransactions([
    makeTransaction(doer.id, "payout", payout, task.id, `Task payout: ${task.title}`, submission.id),
    makeTransaction(house.id, "platform_fee", fee, task.id, `Whop fee: ${task.title}`, submission.id),
    makeTransaction(seller.id, "escrow_release", 0, task.id, `Escrow release marker: ${task.title}`, submission.id)
  ]);
}

export async function rejectSubmission(submissionId: string) {
  const store = await loadStore();
  const submission = store.submissions.find((item) => item.id === submissionId);

  if (!submission) {
    return;
  }

  await persistSubmissions([
    {
      ...submission,
      status: "rejected",
      manual_override: true,
      reviewed_at: nowIso()
    }
  ]);
}

export async function judgeBounty(taskId: string, winnerIds: string[]) {
  const store = await loadStore();
  const task = store.tasks.find((item) => item.id === taskId);

  if (!task || task.type !== "bounty") {
    throw new Error("Bounty task not found.");
  }

  const seller = findProfile(store, task.seller_id)!;
  const house = findProfile(store, WHOP_ID)!;
  const split = task.bounty_split ?? [100];
  const payouts = splitBountyPot(task.payout_cents, split);
  const submissions = store.submissions.filter((submission) => submission.task_id === taskId);
  const updatedProfiles = new Map<string, Profile>();
  const updatedSubmissions: Submission[] = [];
  const transactions: Transaction[] = [];

  winnerIds.filter(Boolean).forEach((submissionId, index) => {
    const submission = submissions.find((item) => item.id === submissionId);

    if (!submission) {
      return;
    }

    const doer = updatedProfiles.get(submission.doer_id) ?? findProfile(store, submission.doer_id)!;
    const payout = payouts[index] ?? 0;
    updatedProfiles.set(submission.doer_id, {
      ...doer,
      balance_cents: doer.balance_cents + payout
    });
    updatedSubmissions.push({
      ...submission,
      status: "approved",
      rank: index + 1,
      payout_cents: payout,
      reviewed_at: nowIso()
    });
    transactions.push(makeTransaction(doer.id, "payout", payout, task.id, `Bounty payout: ${task.title}`, submission.id));
  });

  for (const submission of submissions) {
    if (!winnerIds.includes(submission.id)) {
      updatedSubmissions.push({
        ...submission,
        status: "rejected",
        rank: 0,
        payout_cents: 0,
        reviewed_at: nowIso()
      });
    }
  }

  transactions.push(makeTransaction(house.id, "platform_fee", task.fee_cents, task.id, `Whop fee: ${task.title}`));

  await persistSubmissions(updatedSubmissions);
  await persistTasks([{ ...task, status: "completed" }]);
  await persistProfiles([
    ...Array.from(updatedProfiles.values()),
    { ...seller, escrow_cents: Math.max(0, seller.escrow_cents - task.payout_cents - task.fee_cents) },
    { ...house, balance_cents: house.balance_cents + task.fee_cents }
  ]);
  await persistTransactions(transactions);
}

export async function subscribeCurrentProfileToPro() {
  const current = await getCurrentProfile();

  await persistProfiles([
    {
      ...current,
      is_pro: true,
      balance_cents: current.balance_cents - 999
    }
  ]);
  await persistTransactions([
    makeTransaction(current.id, "pro_subscription", -999, null, "Whop Tasks Pro subscription")
  ]);
}

async function loadStore(): Promise<DemoStore> {
  const supabase = getActiveSupabase();

  if (!supabase) {
    return getDemoStore();
  }

  const [profiles, tasks, submissions, transactions] = await Promise.all([
    supabase.from("profiles").select("*"),
    supabase.from("tasks").select("*"),
    supabase.from("submissions").select("*"),
    supabase.from("transactions").select("*")
  ]);

  if (profiles.error || tasks.error || submissions.error || transactions.error) {
    global.__whopTasksForceDemoStore = true;
    if (process.env.NODE_ENV !== "production") {
      console.warn("Falling back to demo store because Supabase read failed.", {
        profiles: profiles.error?.message,
        tasks: tasks.error?.message,
        submissions: submissions.error?.message,
        transactions: transactions.error?.message
      });
    }
    return getDemoStore();
  }

  return {
    profiles: (profiles.data ?? []) as Profile[],
    tasks: (tasks.data ?? []) as Task[],
    submissions: (submissions.data ?? []) as Submission[],
    transactions: (transactions.data ?? []) as Transaction[]
  };
}

function findProfile(store: DemoStore, id: string) {
  return store.profiles.find((profile) => profile.id === id);
}

function attachSeller(store: DemoStore, task: Task): TaskWithSeller {
  const batchTasks =
    task.type === "ai_assisted" && task.batch_id
      ? store.tasks.filter((item) => item.batch_id === task.batch_id)
      : [task];

  return {
    ...task,
    seller: findProfile(store, task.seller_id) ?? findProfile(store, DANIEL_ID)!,
    submissions_count: submissionsForTask(store, task).length,
    open_batch_count: batchTasks.filter((item) => item.status === "open").length,
    batch_total_count: batchTasks.length
  };
}

function attachDoer(store: DemoStore, submission: Submission): SubmissionWithDoer {
  return {
    ...submission,
    doer: findProfile(store, submission.doer_id) ?? findProfile(store, JAAZIB_ID)!
  };
}

function submissionsForTask(store: DemoStore, task: Task) {
  if (task.type === "ai_assisted" && task.batch_id) {
    const ids = new Set(store.tasks.filter((item) => item.batch_id === task.batch_id).map((item) => item.id));
    return store.submissions.filter((submission) => ids.has(submission.task_id));
  }

  return store.submissions.filter((submission) => submission.task_id === task.id);
}

async function persistProfiles(profiles: Profile[]) {
  const supabase = getActiveSupabase();

  if (supabase) {
    await supabase.from("profiles").upsert(profiles);
    return;
  }

  const store = getDemoStore();
  profiles.forEach((profile) => {
    const index = store.profiles.findIndex((item) => item.id === profile.id);

    if (index >= 0) {
      store.profiles[index] = profile;
    } else {
      store.profiles.push(profile);
    }
  });
}

async function persistTasks(tasks: Task[]) {
  const supabase = getActiveSupabase();

  if (supabase) {
    await supabase.from("tasks").upsert(tasks);
    return;
  }

  const store = getDemoStore();
  tasks.forEach((task) => {
    const index = store.tasks.findIndex((item) => item.id === task.id);

    if (index >= 0) {
      store.tasks[index] = task;
    } else {
      store.tasks.push(task);
    }
  });
}

async function persistSubmissions(submissions: Submission[]) {
  const supabase = getActiveSupabase();

  if (supabase) {
    await supabase.from("submissions").upsert(submissions);
    return;
  }

  const store = getDemoStore();
  submissions.forEach((submission) => {
    const index = store.submissions.findIndex((item) => item.id === submission.id);

    if (index >= 0) {
      store.submissions[index] = submission;
    } else {
      store.submissions.push(submission);
    }
  });
}

async function persistTransactions(transactions: Transaction[]) {
  const supabase = getActiveSupabase();

  if (supabase) {
    await supabase.from("transactions").insert(transactions);
    return;
  }

  const store = getDemoStore();
  store.transactions.push(...transactions);
}

function makeTransaction(
  userId: string,
  type: Transaction["type"],
  amountCents: number,
  taskId: string | null,
  description: string,
  submissionId: string | null = null
): Transaction {
  return {
    id: crypto.randomUUID(),
    user_id: userId,
    type,
    amount_cents: amountCents,
    task_id: taskId,
    submission_id: submissionId,
    description,
    created_at: nowIso()
  };
}

declare global {
  // eslint-disable-next-line no-var
  var __whopTasksForceDemoStore: boolean | undefined;
}

function getActiveSupabase() {
  if (global.__whopTasksForceDemoStore) {
    return null;
  }

  return getSupabaseAdmin();
}
