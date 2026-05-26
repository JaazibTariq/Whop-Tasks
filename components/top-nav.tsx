import Link from "next/link";
import { Flame } from "lucide-react";
import { RoleSwitcher } from "@/components/role-switcher";
import { WalletPill } from "@/components/wallet-pill";
import { ButtonLink } from "@/components/button";
import type { Profile } from "@/lib/types";

const navItems = [
  { href: "/", label: "Browse" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/wallet", label: "Wallet" }
];

export function TopNav({ currentProfile }: { currentProfile: Profile }) {
  return (
    <header className="sticky top-0 z-40 border-b border-midnight-3 bg-midnight/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 text-base font-semibold tracking-tight text-snow">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-dragon-fire text-snow">
            <Flame className="h-5 w-5" />
          </span>
          <span>Whop Tasks</span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-snow-dim transition hover:bg-midnight-2 hover:text-snow"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ButtonLink href="/post" className="hidden sm:inline-flex">
            Post a task
          </ButtonLink>
          <RoleSwitcher currentProfile={currentProfile} />
          <WalletPill profile={currentProfile} />
        </div>
      </div>
    </header>
  );
}
