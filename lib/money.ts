import type { TaskType } from "@/lib/types";

const takeRates: Record<TaskType, number> = {
  standard: 0.15,
  bounty: 0.2,
  ai_assisted: 0.25
};

export function feeForAmount(amountCents: number, taskType: TaskType) {
  return Math.round(amountCents * takeRates[taskType]);
}

export function escrowTotal(baseCents: number, taskType: TaskType) {
  return baseCents + feeForAmount(baseCents, taskType);
}

export function formatMoney(cents: number) {
  const sign = cents < 0 ? "-" : "";
  const absolute = Math.abs(cents);

  return `${sign}${new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(absolute / 100)}`;
}

export function dollarsToCents(value: FormDataEntryValue | null, fallback = 0) {
  const parsed = Number.parseFloat(String(value ?? ""));

  if (Number.isNaN(parsed)) {
    return fallback;
  }

  return Math.round(parsed * 100);
}

export function parseIntField(value: FormDataEntryValue | null, fallback = 0) {
  const parsed = Number.parseInt(String(value ?? ""), 10);

  if (Number.isNaN(parsed)) {
    return fallback;
  }

  return parsed;
}

export function splitBountyPot(potCents: number, split: number[]) {
  return split.map((percentage, index) => {
    if (index === split.length - 1) {
      const paidBeforeLast = split
        .slice(0, -1)
        .reduce((total, pct) => total + Math.round((potCents * pct) / 100), 0);
      return potCents - paidBeforeLast;
    }

    return Math.round((potCents * percentage) / 100);
  });
}
