import * as React from "react";

type DockContextValue = {
  slot: HTMLDivElement | null;
  setSlot: (el: HTMLDivElement | null) => void;
};

export const DockContext = React.createContext<DockContextValue | undefined>(undefined);

type DockProviderProps = {
  children: React.ReactNode;
};

export function DockProvider({ children }: DockProviderProps) {
  const [slot, setSlot] = React.useState<HTMLDivElement | null>(null);

  return <DockContext.Provider value={{ slot, setSlot }}>{children}</DockContext.Provider>;
}
