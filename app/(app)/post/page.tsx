import { ArrowRight, Bot, Rows3, Trophy } from "lucide-react";
import { ButtonLink } from "@/components/button";
import { Badge } from "@/components/badge";

const taskTypes = [
  {
    href: "/post/standard",
    title: "Standard",
    fee: "15% fee",
    copy: "Pay a fixed number of people to do the same job.",
    icon: Rows3
  },
  {
    href: "/post/bounty",
    title: "Bounty",
    fee: "20% fee",
    copy: "Fund one pot and reward the best submissions.",
    icon: Trophy
  },
  {
    href: "/post/ai-assisted",
    title: "AI-assisted",
    fee: "25% fee",
    copy: "Have human reviewers verify, edit, or judge AI output.",
    icon: Bot
  }
];

export default function PostPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-medium tracking-tight">What kind of task?</h1>
        <p className="mt-2 max-w-2xl text-sm text-snow-dim">
          Pick the work shape first. Whop shows the fee upfront and escrows the total before doers start.
        </p>
      </div>
      <section className="grid gap-4 md:grid-cols-3">
        {taskTypes.map((item) => {
          const Icon = item.icon;

          return (
            <a
              key={item.href}
              href={item.href}
              className="group flex min-h-72 flex-col rounded-xl border border-midnight-3 bg-midnight-2 p-6 transition hover:-translate-y-0.5 hover:border-dragon-fire/60 hover:shadow-glow"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-midnight-3 text-dragon-fire">
                  <Icon className="h-5 w-5" />
                </span>
                <Badge tone={item.title === "AI-assisted" ? "lemon" : "default"}>{item.fee}</Badge>
              </div>
              <h2 className="mt-6 text-2xl font-medium tracking-tight">{item.title}</h2>
              <p className="mt-3 text-sm leading-6 text-snow-dim">{item.copy}</p>
              <span className="mt-auto inline-flex items-center gap-2 text-sm font-medium text-snow group-hover:text-dragon-fire">
                Continue <ArrowRight className="h-4 w-4" />
              </span>
            </a>
          );
        })}
      </section>
      <ButtonLink href="/" variant="secondary">
        Browse tasks instead
      </ButtonLink>
    </div>
  );
}
