import { CirclesThreeIcon } from "@phosphor-icons/react";
import { ThemeToggle } from "@widgets/ThemeToggle";
import { useGitHubUser } from "@/hooks/GitHub";

type NavbarProps = {
  title?: string;
};

export function Navbar({ title = "MyHub" }: NavbarProps) {
  const { data: user } = useGitHubUser();

  return (
    <header
      id="navbar"
      className="flex h-14 shrink-0 items-center border-b border-border px-4 md:px-6"
    >
      <span className="flex items-center gap-2 select-none">
        <CirclesThreeIcon size={18} weight="thin" className="opacity-60" />
        <span className="font-heading font-bold text-sm tracking-widest uppercase">{title}</span>
      </span>

      <div className="ml-auto flex items-center gap-2">
        {user && (
          <a
            id="navbar-profile"
            href={user.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <img src={user.avatarUrl} alt={user.login} className="size-6 shrink-0 rounded-full" />
            <span className="hidden sm:inline">{user.login}</span>
          </a>
        )}
        <ThemeToggle />
      </div>
    </header>
  );
}
