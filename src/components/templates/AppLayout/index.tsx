import { Outlet } from "react-router-dom";
import { Navbar } from "@modules/Navbar";

type AppLayoutProps = {
  title?: string;
};

export function AppLayout({ title }: AppLayoutProps) {
  return (
    <div id="app-shell" className="flex flex-col bg-shell h-screen text-foreground grain">
      <Navbar title={title} />
      <div className="flex-1 px-2 md:px-3 pb-2 md:pb-3 min-h-0">
        <div
          id="app-panel"
          className="flex flex-col bg-background shadow-sm border border-border rounded-xl w-full h-full overflow-hidden text-foreground"
        >
          <main id="main-content" className="flex-1 min-h-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
