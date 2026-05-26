import { createBountyTaskAction } from "@/app/actions";
import { Button } from "@/components/button";
import { Field, inputClass, SummaryLine, SummaryRail } from "@/components/form-controls";
import { escrowTotal, feeForAmount, formatMoney } from "@/lib/money";

const defaultPot = 20000;
const fee = feeForAmount(defaultPot, "bounty");
const total = escrowTotal(defaultPot, "bounty");

export default function PostBountyPage() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <section>
        <h1 className="text-3xl font-medium tracking-tight">Post a bounty</h1>
        <p className="mt-2 text-sm text-snow-dim">Best for creative work where the best submission wins.</p>
        <form action={createBountyTaskAction} className="mt-6 space-y-5 rounded-xl border border-midnight-3 bg-midnight-2 p-5">
          <Field label="Title">
            <input name="title" required maxLength={80} defaultValue="Best 30-sec TikTok about our pre-workout" className={inputClass()} />
          </Field>
          <Field label="Description">
            <textarea
              name="description"
              required
              rows={5}
              defaultValue="Create a punchy TikTok showing the product, the use case, and why someone should try it. We will pick the top three submissions."
              className={inputClass()}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category">
              <select name="category" defaultValue="UGC" className={inputClass()}>
                <option>UGC</option>
                <option>Social</option>
                <option>Affiliate</option>
                <option>Community</option>
              </select>
            </Field>
            <Field label="Total pot">
              <input name="pot" type="number" min="20" step="5" defaultValue="200.00" className={inputClass()} />
            </Field>
            <Field label="Winners">
              <select name="winners" defaultValue="3" className={inputClass()}>
                <option value="1">1 winner</option>
                <option value="3">Top 3 split</option>
              </select>
            </Field>
            <Field label="Deadline">
              <input name="deadlineDays" type="number" min="1" max="14" defaultValue="7" className={inputClass()} />
            </Field>
          </div>
          <Button type="submit" className="w-full sm:w-auto">
            Post bounty and escrow {formatMoney(total)}
          </Button>
        </form>
      </section>
      <SummaryRail>
        <h2 className="text-lg font-medium tracking-tight">You will pay</h2>
        <div className="mt-5 space-y-3">
          <SummaryLine label="Total pot" value={formatMoney(defaultPot)} />
          <SummaryLine label="Whop fee (20%)" value={formatMoney(fee)} />
          <div className="border-t border-midnight-3 pt-3">
            <SummaryLine label="Total escrow" value={formatMoney(total)} strong />
          </div>
        </div>
        <p className="mt-4 text-xs text-snow-dim">Default split: first 50%, second 30%, third 20%.</p>
      </SummaryRail>
    </div>
  );
}
