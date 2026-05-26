"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { switchDemoUser } from "@/app/actions";
import { demoUsers } from "@/lib/demo-users";
import type { Profile } from "@/lib/types";

export function RoleSwitcher({ currentProfile }: { currentProfile: Profile }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="inline-flex h-10 items-center gap-2 rounded-full border border-midnight-3 bg-midnight-2 px-3 text-sm text-snow transition hover:border-dragon-fire/50">
        <UserRound className="h-4 w-4 text-snow-dim" />
        <span>{currentProfile.display_name}</span>
        <ChevronDown className="h-4 w-4 text-snow-dim" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          className="z-50 min-w-52 rounded-lg border border-midnight-3 bg-midnight-2 p-1 text-sm text-snow shadow-glow"
        >
          {demoUsers.map((user) => (
            <DropdownMenu.Item
              key={user.id}
              disabled={isPending}
              onSelect={(event) => {
                event.preventDefault();
                startTransition(async () => {
                  await switchDemoUser(user.id);
                  router.refresh();
                });
              }}
              className="flex cursor-pointer items-center justify-between rounded-md px-3 py-2 outline-none hover:bg-midnight-3 data-[disabled]:opacity-60"
            >
              <span>
                <span className="block font-medium">{user.label}</span>
                <span className="block text-xs text-snow-dim">{user.role}</span>
              </span>
              {currentProfile.id === user.id ? <Check className="h-4 w-4 text-dragon-fire" /> : null}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
