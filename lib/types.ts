export type TaskType = "standard" | "bounty" | "ai_assisted";
export type AiSubtype = "verify" | "edit" | "judge";
export type ProofType = "text" | "screenshot" | "url";
export type TaskStatus = "open" | "closed" | "completed";
export type SubmissionStatus = "pending" | "approved" | "rejected";
export type AutoReviewStatus = "pending" | "approved" | "flagged";

export type Profile = {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  balance_cents: number;
  pending_cents: number;
  escrow_cents: number;
  is_pro: boolean;
  is_house: boolean;
  created_at: string;
};

export type Task = {
  id: string;
  seller_id: string;
  type: TaskType;
  title: string;
  description: string;
  category: string;
  payout_cents: number;
  fee_cents: number;
  slots_total: number | null;
  slots_filled: number | null;
  proof_type: ProofType | null;
  bounty_winners_count: number | null;
  bounty_split: number[] | null;
  bounty_deadline: string | null;
  ai_subtype: AiSubtype | null;
  ai_input: string | string[] | null;
  ai_context: string | null;
  ai_model: string | null;
  expected_time_seconds: number | null;
  batch_id: string | null;
  batch_label: string | null;
  reviewers_required: number;
  status: TaskStatus;
  is_boosted: boolean;
  created_at: string;
};

export type Submission = {
  id: string;
  task_id: string;
  doer_id: string;
  proof_text: string | null;
  proof_url: string | null;
  ai_verdict: "correct" | "incorrect" | null;
  ai_edit: string | null;
  ai_choice: number | null;
  ai_rationale: string | null;
  status: SubmissionStatus;
  auto_review_status: AutoReviewStatus;
  auto_review_reason: string | null;
  auto_review_confidence: number | null;
  manual_override: boolean;
  rank: number | null;
  payout_cents: number | null;
  submitted_at: string;
  reviewed_at: string | null;
};

export type TransactionType =
  | "escrow_hold"
  | "escrow_release"
  | "payout"
  | "platform_fee"
  | "refund"
  | "boost_fee"
  | "pro_subscription"
  | "instant_payout_fee";

export type Transaction = {
  id: string;
  user_id: string;
  type: TransactionType;
  amount_cents: number;
  task_id: string | null;
  submission_id: string | null;
  description: string;
  created_at: string;
};

export type TaskWithSeller = Task & {
  seller: Profile;
  submissions_count: number;
  open_batch_count?: number;
  batch_total_count?: number;
};

export type SubmissionWithDoer = Submission & {
  doer: Profile;
};

export type DashboardTask = TaskWithSeller & {
  submissions: SubmissionWithDoer[];
  batch_completed_count?: number;
  batch_average_seconds?: number;
};
