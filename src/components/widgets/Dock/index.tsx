import { useDockSlot } from "@/hooks/Dock";

type DockProps = {
  id: string;
};

export function Dock({ id }: DockProps) {
  const { setSlot } = useDockSlot();

  return (
    <div
      id={id}
      ref={setSlot}
      className="flex min-w-0 max-w-full items-center gap-1 overflow-x-auto rounded-full bg-accent p-1 empty:hidden"
    />
  );
}
