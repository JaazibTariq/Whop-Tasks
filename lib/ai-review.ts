import type { Submission, Task } from "@/lib/types";

const rationales = {
  standard: [
    "Proof URL matches the expected domain and includes the requested completion signal.",
    "Screenshot-style proof contains the task keywords and no obvious mismatch.",
    "Text proof matches the task requirements with high semantic overlap."
  ],
  ai_assisted_verify: [
    "Verdict is consistent with the expected pattern for this product category.",
    "Reviewer response aligns with the quality threshold and no flags were raised."
  ],
  ai_assisted_edit: [
    "Edit preserves original intent while improving clarity and structure.",
    "Edited output stays within the expected length and removes low-quality wording."
  ],
  ai_assisted_judge: [
    "Selected option has stronger specificity and fewer unsupported claims.",
    "Choice is consistent with the ranking guidelines for the batch."
  ]
};

export function generateReviewRationale(task: Task, submission: Submission) {
  const key =
    task.type === "ai_assisted"
      ? (`ai_assisted_${task.ai_subtype ?? "verify"}` as keyof typeof rationales)
      : "standard";
  const pool = rationales[key] ?? rationales.standard;
  const seed = `${task.id}${submission.id}`.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);

  return {
    confidence: 88 + (seed % 11),
    reason: pool[seed % pool.length]
  };
}
