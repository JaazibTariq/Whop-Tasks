import { TopNav } from "@/components/top-nav";
import { getCurrentProfile } from "@/lib/data";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const currentProfile = await getCurrentProfile();

  return (
    <div className="min-h-screen bg-midnight">
      <TopNav currentProfile={currentProfile} />
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
