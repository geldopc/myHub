import { Outlet } from "react-router-dom";
import { Navbar } from "@modules/Navbar";

type AppLayoutProps = {
  title?: string;
};

export function AppLayout({ title }: AppLayoutProps) {
  return (
    <div id="app-shell" className="grain flex h-screen bg-shell p-2 md:p-3">
      <div
        id="app-panel"
        className="flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border border-border bg-background text-foreground shadow-sm"
      >
        <Navbar title={title} />
        <main id="main-content" className="min-h-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
