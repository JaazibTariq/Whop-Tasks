create extension if not exists pgcrypto;

drop table if exists transactions cascade;
drop table if exists submissions cascade;
drop table if exists tasks cascade;
drop table if exists profiles cascade;

create table profiles (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  display_name text not null,
  avatar_url text,
  balance_cents bigint default 0 not null,
  pending_cents bigint default 0 not null,
  escrow_cents bigint default 0 not null,
  is_pro boolean default false not null,
  is_house boolean default false not null,
  created_at timestamptz default now() not null
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references profiles(id) not null,
  type text not null check (type in ('standard', 'bounty', 'ai_assisted')),
  title text not null,
  description text not null,
  category text not null,
  payout_cents bigint not null,
  fee_cents bigint not null,
  slots_total int,
  slots_filled int default 0,
  proof_type text check (proof_type in ('text', 'screenshot', 'url')),
  bounty_winners_count int check (bounty_winners_count in (1, 3)),
  bounty_split jsonb,
  bounty_deadline timestamptz,
  ai_subtype text check (ai_subtype in ('verify', 'edit', 'judge')),
  ai_input jsonb,
  ai_context text,
  ai_model text,
  expected_time_seconds int,
  batch_id uuid,
  batch_label text,
  reviewers_required int default 1 not null,
  status text default 'open' not null check (status in ('open', 'closed', 'completed')),
  is_boosted boolean default false not null,
  created_at timestamptz default now() not null
);

create table submissions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid references tasks(id) on delete cascade not null,
  doer_id uuid references profiles(id) not null,
  proof_text text,
  proof_url text,
  ai_verdict text check (ai_verdict in ('correct', 'incorrect')),
  ai_edit text,
  ai_choice int,
  ai_rationale text,
  status text default 'pending' not null check (status in ('pending', 'approved', 'rejected')),
  auto_review_status text default 'pending' not null check (auto_review_status in ('pending', 'approved', 'flagged')),
  auto_review_reason text,
  auto_review_confidence int,
  manual_override boolean default false not null,
  rank int,
  payout_cents bigint,
  submitted_at timestamptz default now() not null,
  reviewed_at timestamptz
);

create table transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) not null,
  type text not null check (type in (
    'escrow_hold',
    'escrow_release',
    'payout',
    'platform_fee',
    'refund',
    'boost_fee',
    'pro_subscription',
    'instant_payout_fee'
  )),
  amount_cents bigint not null,
  task_id uuid references tasks(id),
  submission_id uuid references submissions(id),
  description text not null,
  created_at timestamptz default now() not null
);

create index tasks_type_status_created_idx on tasks (type, status, created_at desc);
create index tasks_batch_idx on tasks (batch_id) where batch_id is not null;
create index tasks_seller_idx on tasks (seller_id);
create index submissions_task_status_idx on submissions (task_id, status);
create index submissions_doer_submitted_idx on submissions (doer_id, submitted_at desc);
create index transactions_user_created_idx on transactions (user_id, created_at desc);
