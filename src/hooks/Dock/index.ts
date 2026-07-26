import * as React from "react";
import { DockContext } from "@/providers/Dock";

export function useDockSlot() {
  const context = React.useContext(DockContext);
  if (context === undefined) {
    throw new Error("useDockSlot must be used within a DockProvider");
  }
  return context;
}
