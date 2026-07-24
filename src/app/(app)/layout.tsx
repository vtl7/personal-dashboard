export const dynamic = "force-dynamic";
import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { MobileBottomNav } from "@/components/layout/mobile-nav";

import { FloatingChat } from "@/components/chat/floating-chat";
import { VersionFooter } from "@/components/layout/version-footer";

export default function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 relative">
        <TopBar />
        <div className="flex-1 overflow-auto scrollbar-thin pb-20 lg:pb-0 flex flex-col">
          <div className="mx-auto max-w-7xl px-4 py-5 lg:px-8 lg:py-6 flex-1 w-full">{children}</div>
          <VersionFooter />
        </div>
        <FloatingChat />
      </main>
      <MobileBottomNav />
    </div>
  );
}
