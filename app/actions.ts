"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  approveSubmission,
  createTaskForCurrentProfile,
  judgeBounty,
  rejectSubmission,
  submitTaskForCurrentProfile,
  subscribeCurrentProfileToPro
} from "@/lib/data";
import { dollarsToCents, parseIntField } from "@/lib/money";
import type { AiSubtype, ProofType } from "@/lib/types";

export async function switchDemoUser(userId: string) {
  cookies().set("demo_user_id", userId, {
    path: "/",
    sameSite: "lax",
    httpOnly: false
  });
  revalidatePath("/", "layout");
}

export async function createStandardTaskAction(formData: FormData) {
  const title = requiredText(formData, "title");
  const description = requiredText(formData, "description");
  const category = requiredText(formData, "category");
  const payoutCents = Math.max(25, dollarsToCents(formData.get("payout"), 200));
  const slotsTotal = Math.min(100, Math.max(1, parseIntField(formData.get("slots"), 25)));
  const proofType = (formData.get("proofType") ?? "text") as ProofType;
  const taskId = await createTaskForCurrentProfile({
    type: "standard",
    title,
    description,
    category,
    payoutCents,
    slotsTotal,
    proofType,
    isBoosted: formData.get("isBoosted") === "on"
  });

  revalidatePath("/", "layout");
  redirect(`/dashboard?posted=${taskId}`);
}

export async function createBountyTaskAction(formData: FormData) {
  const title = requiredText(formData, "title");
  const description = requiredText(formData, "description");
  const category = requiredText(formData, "category");
  const potCents = Math.max(2000, dollarsToCents(formData.get("pot"), 20000));
  const winnersCount = parseIntField(formData.get("winners"), 3) === 1 ? 1 : 3;
  const split = winnersCount === 1 ? [100] : [50, 30, 20];
  const deadlineDays = Math.max(1, Math.min(14, parseIntField(formData.get("deadlineDays"), 7)));
  const deadline = new Date(Date.now() + deadlineDays * 86_400_000).toISOString();
  const taskId = await createTaskForCurrentProfile({
    type: "bounty",
    title,
    description,
    category,
    potCents,
    winnersCount,
    split,
    deadline
  });

  revalidatePath("/", "layout");
  redirect(`/dashboard?posted=${taskId}`);
}

export async function createAiTaskAction(formData: FormData) {
  const title = requiredText(formData, "title");
  const description = requiredText(formData, "description");
  const category = requiredText(formData, "category");
  const subtype = (formData.get("subtype") ?? "verify") as AiSubtype;
  const context = requiredText(formData, "context");
  const model = requiredText(formData, "model");
  const inputs = parseBatchInput(requiredText(formData, "batchInput"));
  const payoutCents = Math.max(25, dollarsToCents(formData.get("payout"), 75));
  const expectedSeconds = Math.max(15, Math.min(120, parseIntField(formData.get("expectedSeconds"), 30)));
  const reviewersRequired = formData.get("consensus") === "on" ? 2 : 1;
  const taskId = await createTaskForCurrentProfile({
    type: "ai_assisted",
    title,
    description,
    category,
    subtype,
    context,
    model,
    inputs,
    payoutCents,
    expectedSeconds,
    reviewersRequired
  });

  revalidatePath("/", "layout");
  redirect(`/dashboard?posted=${taskId}`);
}

export async function submitTaskAction(formData: FormData) {
  const taskId = requiredText(formData, "taskId");
  await submitTaskForCurrentProfile({
    taskId,
    proofText: textOrUndefined(formData.get("proofText")),
    proofUrl: textOrUndefined(formData.get("proofUrl")),
    aiVerdict: verdictOrUndefined(formData.get("aiVerdict")),
    aiEdit: textOrUndefined(formData.get("aiEdit")),
    aiChoice: formData.get("aiChoice") ? parseIntField(formData.get("aiChoice"), 0) : undefined
  });

  revalidatePath("/", "layout");
  redirect(`/tasks/${taskId}?submitted=1`);
}

export async function approveSubmissionAction(formData: FormData) {
  const submissionId = requiredText(formData, "submissionId");
  await approveSubmission(submissionId);
  revalidatePath("/", "layout");
}

export async function rejectSubmissionAction(formData: FormData) {
  const submissionId = requiredText(formData, "submissionId");
  await rejectSubmission(submissionId);
  revalidatePath("/", "layout");
}

export async function judgeBountyAction(formData: FormData) {
  const taskId = requiredText(formData, "taskId");
  const winnerIds = ["winner1", "winner2", "winner3"]
    .map((field) => textOrUndefined(formData.get(field)))
    .filter((value): value is string => Boolean(value));

  await judgeBounty(taskId, winnerIds);
  revalidatePath("/", "layout");
}

export async function subscribeProAction() {
  await subscribeCurrentProfileToPro();
  revalidatePath("/", "layout");
}

function requiredText(formData: FormData, key: string) {
  const value = String(formData.get(key) ?? "").trim();

  if (!value) {
    throw new Error(`${key} is required.`);
  }

  return value;
}

function textOrUndefined(value: FormDataEntryValue | null) {
  const text = String(value ?? "").trim();
  return text ? text : undefined;
}

function verdictOrUndefined(value: FormDataEntryValue | null) {
  if (value === "correct" || value === "incorrect") {
    return value;
  }

  return undefined;
}

function parseBatchInput(value: string) {
  const trimmed = value.trim();

  try {
    const parsed = JSON.parse(trimmed);

    if (Array.isArray(parsed)) {
      return parsed.map((item) => (typeof item === "string" ? item : JSON.stringify(item))).filter(Boolean);
    }
  } catch {
    // Plain text input is the common path for the demo.
  }

  return trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}
