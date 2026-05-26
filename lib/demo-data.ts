import { DANIEL_ID, JAAZIB_ID, WHOP_ID } from "@/lib/demo-users";
import { daysFromNow, nowIso } from "@/lib/utils";
import type { Profile, Submission, Task, Transaction } from "@/lib/types";

const CREATOR_MAX_ID = "10000000-0000-4000-8000-000000000004";
const LILA_ID = "10000000-0000-4000-8000-000000000005";
const NOAH_ID = "10000000-0000-4000-8000-000000000006";

export const STANDARD_REVIEW_ID = "20000000-0000-4000-8000-000000000001";
export const STANDARD_APP_ID = "20000000-0000-4000-8000-000000000002";
export const BOUNTY_TIKTOK_ID = "20000000-0000-4000-8000-000000000003";
export const AI_BATCH_ID = "30000000-0000-4000-8000-000000000001";

const start = new Date(Date.now() - 86_400_000).toISOString();

export type DemoStore = {
  profiles: Profile[];
  tasks: Task[];
  submissions: Submission[];
  transactions: Transaction[];
};

export function createDemoStore(): DemoStore {
  const profiles: Profile[] = [
    {
      id: DANIEL_ID,
      username: "daniel_tasks",
      display_name: "Daniel",
      avatar_url: null,
      balance_cents: 50000,
      pending_cents: 0,
      escrow_cents: 8400,
      is_pro: false,
      is_house: false,
      created_at: start
    },
    {
      id: JAAZIB_ID,
      username: "jaazib",
      display_name: "Jaazib",
      avatar_url: null,
      balance_cents: 48750,
      pending_cents: 1225,
      escrow_cents: 0,
      is_pro: false,
      is_house: false,
      created_at: start
    },
    {
      id: WHOP_ID,
      username: "whop",
      display_name: "Whop",
      avatar_url: null,
      balance_cents: 14700,
      pending_cents: 0,
      escrow_cents: 0,
      is_pro: true,
      is_house: true,
      created_at: start
    },
    profile(CREATOR_MAX_ID, "creator_max", "Creator Max"),
    profile(LILA_ID, "lila_films", "Lila Films"),
    profile(NOAH_ID, "noahugc", "Noah UGC")
  ];

  const tasks: Task[] = [
    {
      id: STANDARD_REVIEW_ID,
      seller_id: DANIEL_ID,
      type: "standard",
      title: "Leave a 5-star review on our Chrome extension",
      description:
        "Install the extension, use it once, then leave a short review. Paste the public review or screenshot URL after completion.",
      category: "Social",
      payout_cents: 200,
      fee_cents: 30,
      slots_total: 25,
      slots_filled: 18,
      proof_type: "screenshot",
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
      is_boosted: true,
      created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
    },
    {
      id: STANDARD_APP_ID,
      seller_id: DANIEL_ID,
      type: "standard",
      title: "Test our iOS onboarding and share one blocker",
      description:
        "Create an account, complete onboarding, and paste one sentence about anything that felt confusing.",
      category: "App testing",
      payout_cents: 500,
      fee_cents: 75,
      slots_total: 12,
      slots_filled: 6,
      proof_type: "text",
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
      is_boosted: false,
      created_at: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString()
    },
    {
      id: BOUNTY_TIKTOK_ID,
      seller_id: DANIEL_ID,
      type: "bounty",
      title: "Best 30-sec TikTok about our pre-workout",
      description:
        "Create a punchy TikTok showing the product, the use case, and why someone should try it. We will pick the top three submissions.",
      category: "UGC",
      payout_cents: 20000,
      fee_cents: 4000,
      slots_total: null,
      slots_filled: null,
      proof_type: "url",
      bounty_winners_count: 3,
      bounty_split: [50, 30, 20],
      bounty_deadline: daysFromNow(2),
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
      created_at: new Date(Date.now() - 28 * 60 * 60 * 1000).toISOString()
    },
    ...aiTasks()
  ];

  const submissions: Submission[] = [
    submission("40000000-0000-4000-8000-000000000001", STANDARD_REVIEW_ID, JAAZIB_ID, {
      proof_url: "https://screens.example/review-jaazib",
      status: "approved",
      auto_review_status: "approved",
      auto_review_reason: "Screenshot-style proof contains the task keywords and no obvious mismatch.",
      auto_review_confidence: 94,
      payout_cents: 200,
      reviewed_at: new Date(Date.now() - 8 * 60 * 1000).toISOString()
    }),
    submission("40000000-0000-4000-8000-000000000002", STANDARD_REVIEW_ID, CREATOR_MAX_ID, {
      proof_url: "https://screens.example/review-max",
      status: "pending",
      auto_review_status: "approved",
      auto_review_reason: "Proof URL matches the expected domain and includes the requested completion signal.",
      auto_review_confidence: 92
    }),
    submission("40000000-0000-4000-8000-000000000003", STANDARD_APP_ID, LILA_ID, {
      proof_text: "The email confirmation step took the longest because it landed in promotions.",
      status: "pending",
      auto_review_status: "approved",
      auto_review_reason: "Text proof matches the task requirements with high semantic overlap.",
      auto_review_confidence: 95
    }),
    bountySubmission("40000000-0000-4000-8000-000000000004", CREATOR_MAX_ID, "https://tiktok.com/@creator_max/video/1"),
    bountySubmission("40000000-0000-4000-8000-000000000005", LILA_ID, "https://tiktok.com/@lila_films/video/9"),
    bountySubmission("40000000-0000-4000-8000-000000000006", NOAH_ID, "https://tiktok.com/@noahugc/video/4"),
    aiSubmission("40000000-0000-4000-8000-000000000007", "20000000-0000-4000-8000-000000000101")
  ];

  const transactions: Transaction[] = [
    tx("50000000-0000-4000-8000-000000000001", JAAZIB_ID, "payout", 200, STANDARD_REVIEW_ID, "Task payout: Chrome extension review", 8),
    tx("50000000-0000-4000-8000-000000000002", JAAZIB_ID, "payout", 75, "20000000-0000-4000-8000-000000000101", "Task payout: AI verify #1", 10),
    tx("50000000-0000-4000-8000-000000000003", JAAZIB_ID, "payout", 75, "20000000-0000-4000-8000-000000000102", "Task payout: AI verify #2", 12),
    tx("50000000-0000-4000-8000-000000000004", JAAZIB_ID, "payout", 10000, BOUNTY_TIKTOK_ID, "Bounty payout: TikTok concept winner", 1440),
    tx("50000000-0000-4000-8000-000000000005", JAAZIB_ID, "instant_payout_fee", -45, null, "Instant payout fee", 1500),
    tx("50000000-0000-4000-8000-000000000006", DANIEL_ID, "escrow_hold", -5750, STANDARD_REVIEW_ID, "Escrow hold: Chrome extension review", 1800),
    tx("50000000-0000-4000-8000-000000000007", WHOP_ID, "platform_fee", 30, STANDARD_REVIEW_ID, "Whop fee: Chrome extension review", 8),
    tx("50000000-0000-4000-8000-000000000008", WHOP_ID, "platform_fee", 19, "20000000-0000-4000-8000-000000000101", "Whop fee: AI verify #1", 10)
  ];

  return {
    profiles,
    tasks,
    submissions,
    transactions
  };
}

function profile(id: string, username: string, displayName: string): Profile {
  return {
    id,
    username,
    display_name: displayName,
    avatar_url: null,
    balance_cents: 0,
    pending_cents: 0,
    escrow_cents: 0,
    is_pro: false,
    is_house: false,
    created_at: start
  };
}

function aiTasks(): Task[] {
  const inputs = [
    "Experience crystal-clear sound with premium noise cancelling Bluetooth 5.3 headphones, 40 hours of battery life, and a fold-flat travel case.",
    "This ceramic water bottle keeps drinks cold for 36 hours and includes a built-in UV purifier.",
    "Our compact standing desk converter supports dual monitors up to 34 inches and lifts smoothly with one hand.",
    "The meal prep app builds a grocery list from your macro targets and removes duplicate ingredients.",
    "This no-code analytics dashboard connects to Stripe, Shopify, and TikTok Shop in under five minutes.",
    "The creator CRM reminds you to follow up with brand partners and tracks unpaid invoices."
  ];

  return inputs.map((input, index) => ({
    id: `20000000-0000-4000-8000-00000000010${index + 1}`,
    seller_id: DANIEL_ID,
    type: "ai_assisted",
    title: "Verify GPT-4o product descriptions",
    description:
      "Review AI-generated product descriptions and mark whether each one is factually plausible and useful.",
    category: "AI Labels",
    payout_cents: 75,
    fee_cents: 19,
    slots_total: null,
    slots_filled: null,
    proof_type: null,
    bounty_winners_count: null,
    bounty_split: null,
    bounty_deadline: null,
    ai_subtype: "verify",
    ai_input: input,
    ai_context:
      "This product description was generated for an ecommerce listing. Mark it Correct only if there are no unsupported factual claims.",
    ai_model: "GPT-4o",
    expected_time_seconds: 30,
    batch_id: AI_BATCH_ID,
    batch_label: "GPT-4o product descriptions",
    reviewers_required: 1,
    status: index === 0 ? "completed" : "open",
    is_boosted: false,
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  }));
}

function submission(
  id: string,
  taskId: string,
  doerId: string,
  overrides: Partial<Submission>
): Submission {
  return {
    id,
    task_id: taskId,
    doer_id: doerId,
    proof_text: null,
    proof_url: null,
    ai_verdict: null,
    ai_edit: null,
    ai_choice: null,
    ai_rationale: null,
    status: "pending",
    auto_review_status: "pending",
    auto_review_reason: null,
    auto_review_confidence: null,
    manual_override: false,
    rank: null,
    payout_cents: null,
    submitted_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    reviewed_at: null,
    ...overrides
  };
}

function bountySubmission(id: string, doerId: string, url: string) {
  return submission(id, BOUNTY_TIKTOK_ID, doerId, {
    proof_text: "Submitted a short-form video concept with product hook, CTA, and usage shot.",
    proof_url: url,
    submitted_at: new Date(Date.now() - 90 * 60 * 1000).toISOString()
  });
}

function aiSubmission(id: string, taskId: string) {
  return submission(id, taskId, JAAZIB_ID, {
    ai_verdict: "correct",
    ai_rationale: "Looks plausible and product-specific.",
    status: "approved",
    auto_review_status: "approved",
    auto_review_reason: "Verdict is consistent with the expected pattern for this product category.",
    auto_review_confidence: 93,
    payout_cents: 75,
    reviewed_at: nowIso()
  });
}

function tx(
  id: string,
  userId: string,
  type: Transaction["type"],
  amountCents: number,
  taskId: string | null,
  description: string,
  minutesAgo: number
): Transaction {
  return {
    id,
    user_id: userId,
    type,
    amount_cents: amountCents,
    task_id: taskId,
    submission_id: null,
    description,
    created_at: new Date(Date.now() - minutesAgo * 60 * 1000).toISOString()
  };
}

declare global {
  // eslint-disable-next-line no-var
  var __whopTasksDemoStore: DemoStore | undefined;
}

export function getDemoStore() {
  if (!global.__whopTasksDemoStore) {
    global.__whopTasksDemoStore = createDemoStore();
  }

  return global.__whopTasksDemoStore;
}
