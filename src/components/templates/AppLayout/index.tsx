import { Outlet } from "react-router-dom";
import { Navbar } from "@modules/Navbar";

type AppLayoutProps = {
  title?: string;
};

export function AppLayout({ title }: AppLayoutProps) {
  return (
    <div id="app-layout" className="grain flex h-screen flex-col overflow-hidden bg-background text-foreground">
      <Navbar title={title} />
      <main id="main-content" className="min-h-0 flex-1">
        <Outlet />
      </main>
    </div>
  );
}
