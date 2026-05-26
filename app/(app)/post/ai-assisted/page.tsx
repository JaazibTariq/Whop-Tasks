import { createAiTaskAction } from "@/app/actions";
import { Button } from "@/components/button";
import { Field, inputClass, SummaryLine, SummaryRail } from "@/components/form-controls";
import { escrowTotal, feeForAmount, formatMoney } from "@/lib/money";

const defaultItems = 5;
const defaultPayout = 75;
const base = defaultPayout * defaultItems;
const fee = feeForAmount(base, "ai_assisted");
const total = escrowTotal(base, "ai_assisted");

export default function PostAiAssistedPage() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <section>
        <h1 className="text-3xl font-medium tracking-tight">Post an AI-assisted batch</h1>
        <p className="mt-2 text-sm text-snow-dim">Best for fast human review over generated output.</p>
        <form action={createAiTaskAction} className="mt-6 space-y-5 rounded-xl border border-midnight-3 bg-midnight-2 p-5">
          <Field label="Title">
            <input name="title" required defaultValue="Verify GPT-4o product descriptions" className={inputClass()} />
          </Field>
          <Field label="Description">
            <textarea
              name="description"
              required
              rows={4}
              defaultValue="Review AI-generated product descriptions and mark whether each one is factually plausible and useful."
              className={inputClass()}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category">
              <select name="category" defaultValue="AI Labels" className={inputClass()}>
                <option>AI Labels</option>
                <option>App testing</option>
                <option>Surveys</option>
              </select>
            </Field>
            <Field label="Sub-type">
              <select name="subtype" defaultValue="verify" className={inputClass()}>
                <option value="verify">Verify</option>
                <option value="edit">Edit</option>
                <option value="judge">Judge</option>
              </select>
            </Field>
            <Field label="AI model used">
              <select name="model" defaultValue="GPT-4o" className={inputClass()}>
                <option>GPT-4o</option>
                <option>Claude</option>
                <option>Gemini</option>
                <option>Other</option>
              </select>
            </Field>
            <Field label="Expected seconds per item">
              <input name="expectedSeconds" type="number" min="15" max="120" defaultValue="30" className={inputClass()} />
            </Field>
            <Field label="Payout per item">
              <input name="payout" type="number" min="0.25" step="0.25" defaultValue="0.75" className={inputClass()} />
            </Field>
          </div>
          <Field label="Context for reviewers">
            <textarea
              name="context"
              required
              rows={4}
              defaultValue="This product description was generated for an ecommerce listing. Mark it Correct only if there are no unsupported factual claims."
              className={inputClass()}
            />
          </Field>
          <Field label="Batch input" hint="One item per line. For judge tasks, separate options with a pipe character.">
            <textarea
              name="batchInput"
              required
              rows={7}
              defaultValue={[
                "Experience crystal-clear sound with premium noise cancelling Bluetooth 5.3 headphones and 40 hours of battery life.",
                "This ceramic water bottle keeps drinks cold for 36 hours and includes a built-in UV purifier.",
                "Our compact standing desk converter supports dual monitors up to 34 inches.",
                "The meal prep app builds a grocery list from your macro targets.",
                "This no-code analytics dashboard connects to Stripe, Shopify, and TikTok Shop."
              ].join("\n")}
              className={inputClass()}
            />
          </Field>
          <label className="flex items-center gap-3 rounded-lg border border-midnight-3 bg-midnight p-3 text-sm text-snow-dim">
            <input name="consensus" type="checkbox" className="h-4 w-4 accent-dragon-fire" />
            Require 2 reviewers per item
          </label>
          <Button type="submit" className="w-full sm:w-auto">
            Post batch and escrow {formatMoney(total)}
          </Button>
        </form>
      </section>
      <SummaryRail>
        <h2 className="text-lg font-medium tracking-tight">You will pay</h2>
        <div className="mt-5 space-y-3">
          <SummaryLine label={`${defaultItems} items x ${formatMoney(defaultPayout)}`} value={formatMoney(base)} />
          <SummaryLine label="Whop fee (25%)" value={formatMoney(fee)} />
          <div className="border-t border-midnight-3 pt-3">
            <SummaryLine label="Total escrow" value={formatMoney(total)} strong />
          </div>
        </div>
        <p className="mt-4 text-xs text-snow-dim">Estimated completion: about 12 minutes once the feed has active doers.</p>
      </SummaryRail>
    </div>
  );
}
