import { CreditCard, Flame, LockKeyhole, Zap } from "lucide-react";
import { subscribeProAction } from "@/app/actions";
import { Button } from "@/components/button";
import { getCurrentProfile, getWallet } from "@/lib/data";
import { formatMoney } from "@/lib/money";
import { timeAgo } from "@/lib/utils";

export default async function WalletPage() {
  const current = await getCurrentProfile();
  const { profile, transactions } = await getWallet(current.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-medium tracking-tight">Wallet</h1>
        <p className="mt-2 text-sm text-snow-dim">Balances, escrow, platform fees, and payout history for {profile.display_name}.</p>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <BalanceCard icon={CreditCard} label="Available" value={formatMoney(profile.balance_cents)} accent />
        <BalanceCard icon={Zap} label="Pending" value={formatMoney(profile.pending_cents)} subcopy="Awaiting review" />
        <BalanceCard icon={LockKeyhole} label="In escrow" value={formatMoney(profile.escrow_cents)} subcopy="Locked in active tasks" />
      </section>

      {!profile.is_pro && !profile.is_house ? (
        <section className="rounded-xl border border-lemon/30 bg-lemon p-5 text-midnight">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <Zap className="h-5 w-5" />
                Upgrade to Whop Tasks Pro
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-midnight/75">
                Instant payouts, early access to fresh tasks, and a Pro badge for higher-quality work.
              </p>
            </div>
            <form action={subscribeProAction}>
              <Button type="submit" variant="secondary" className="border-midnight bg-midnight text-snow hover:bg-midnight/90">
                Upgrade for $9.99/mo
              </Button>
            </form>
          </div>
        </section>
      ) : null}

      <section className="rounded-xl border border-midnight-3 bg-midnight-2 p-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-medium tracking-tight">Transaction history</h2>
          <Flame className="h-5 w-5 text-dragon-fire" />
        </div>
        <div className="mt-5 divide-y divide-midnight-3">
          {transactions.length ? (
            transactions.map((transaction) => (
              <div key={transaction.id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium">{transaction.description}</p>
                  <p className="mt-1 text-xs text-snow-dim">
                    {transaction.type.replaceAll("_", " ")} - {timeAgo(transaction.created_at)}
                  </p>
                </div>
                <p className={`money text-sm font-semibold ${transaction.amount_cents >= 0 ? "text-dragon-fire" : "text-snow-dim"}`}>
                  {transaction.amount_cents > 0 ? "+" : ""}
                  {formatMoney(transaction.amount_cents)}
                </p>
              </div>
            ))
          ) : (
            <p className="py-8 text-center text-sm text-snow-dim">No transactions yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}

function BalanceCard({
  icon: Icon,
  label,
  value,
  subcopy,
  accent = false
}: {
  icon: typeof CreditCard;
  label: string;
  value: string;
  subcopy?: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-midnight-3 bg-midnight-2 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-snow-dim">{label}</p>
        <Icon className="h-5 w-5 text-snow-dim" />
      </div>
      <p className={`money mt-3 text-3xl font-semibold ${accent ? "text-dragon-fire" : "text-snow"}`}>{value}</p>
      {subcopy ? <p className="mt-2 text-sm text-snow-dim">{subcopy}</p> : null}
    </div>
  );
}
