import { Router } from "@/routes";
import { DockProvider } from "@/providers/Dock";

export default function App() {
  return (
    <DockProvider>
      <Router />
    </DockProvider>
  );
}
