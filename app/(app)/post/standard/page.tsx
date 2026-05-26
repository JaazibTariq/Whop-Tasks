import { createStandardTaskAction } from "@/app/actions";
import { Button } from "@/components/button";
import { Field, inputClass, SummaryLine, SummaryRail } from "@/components/form-controls";
import { escrowTotal, feeForAmount, formatMoney } from "@/lib/money";

const defaultPayout = 200;
const defaultSlots = 25;
const fee = feeForAmount(defaultPayout * defaultSlots, "standard");
const total = escrowTotal(defaultPayout * defaultSlots, "standard");

export default function PostStandardPage() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <section>
        <h1 className="text-3xl font-medium tracking-tight">Post a standard task</h1>
        <p className="mt-2 text-sm text-snow-dim">Best for simple repeated jobs with quick proof.</p>
        <form action={createStandardTaskAction} className="mt-6 space-y-5 rounded-xl border border-midnight-3 bg-midnight-2 p-5">
          <Field label="Title">
            <input name="title" required maxLength={80} defaultValue="Leave a 5-star review on our Chrome extension" className={inputClass()} />
          </Field>
          <Field label="Description">
            <textarea
              name="description"
              required
              rows={5}
              defaultValue="Install the extension, use it once, then leave a short review. Paste the public review or screenshot URL after completion."
              className={inputClass()}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category">
              <select name="category" defaultValue="Social" className={inputClass()}>
                <option>Social</option>
                <option>App testing</option>
                <option>Surveys</option>
                <option>Community</option>
              </select>
            </Field>
            <Field label="Proof type">
              <select name="proofType" defaultValue="screenshot" className={inputClass()}>
                <option value="text">Text</option>
                <option value="screenshot">Screenshot URL</option>
                <option value="url">Link URL</option>
              </select>
            </Field>
            <Field label="Payout per slot">
              <input name="payout" type="number" min="0.25" step="0.25" defaultValue="2.00" className={inputClass()} />
            </Field>
            <Field label="Number of slots">
              <input name="slots" type="number" min="1" max="100" defaultValue="25" className={inputClass()} />
            </Field>
          </div>
          <label className="flex items-center gap-3 rounded-lg border border-midnight-3 bg-midnight p-3 text-sm text-snow-dim">
            <input name="isBoosted" type="checkbox" className="h-4 w-4 accent-dragon-fire" />
            Mark this as boosted in the demo feed
          </label>
          <Button type="submit" className="w-full sm:w-auto">
            Post task and escrow {formatMoney(total)}
          </Button>
        </form>
      </section>
      <SummaryRail>
        <h2 className="text-lg font-medium tracking-tight">You will pay</h2>
        <div className="mt-5 space-y-3">
          <SummaryLine label={`${formatMoney(defaultPayout)} x ${defaultSlots} slots`} value={formatMoney(defaultPayout * defaultSlots)} />
          <SummaryLine label="Whop fee (15%)" value={formatMoney(fee)} />
          <div className="border-t border-midnight-3 pt-3">
            <SummaryLine label="Total escrow" value={formatMoney(total)} strong />
          </div>
        </div>
        <p className="mt-4 text-xs text-snow-dim">Held until submitted work is approved.</p>
      </SummaryRail>
    </div>
  );
}
