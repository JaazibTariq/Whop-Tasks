import Link from "next/link";
import { Wallet } from "lucide-react";
import { formatMoney } from "@/lib/money";
import type { Profile } from "@/lib/types";

export function WalletPill({ profile }: { profile: Profile }) {
  return (
    <Link
      href="/wallet"
      className="inline-flex h-10 items-center gap-2 rounded-full border border-midnight-3 bg-midnight-2 px-3 text-sm font-semibold text-dragon-fire transition hover:border-dragon-fire/50"
    >
      <Wallet className="h-4 w-4" />
      <span className="money">{formatMoney(profile.balance_cents)}</span>
    </Link>
  );
}
