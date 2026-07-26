import { CirclesThreeIcon } from "@phosphor-icons/react";
import { ThemeToggle } from "@widgets/ThemeToggle";
import { useGitHubUser } from "@/hooks/GitHub";

type NavbarProps = {
  title?: string;
};

export function Navbar({ title = "MyHub" }: NavbarProps) {
  const { data: user } = useGitHubUser();

  return (
    <header id="navbar" className="shell-chrome flex h-14 shrink-0 items-center px-2 md:px-3">

      <span className="flex items-center gap-2 select-none">
        <CirclesThreeIcon size={16} weight="thin" className="opacity-60" />
        <span className="font-heading font-bold text-sm tracking-widest uppercase">{title}</span>
      </span>

      <div className="ml-auto flex items-center gap-2">
        {user && (
          <a
            id="navbar-profile"
            href={user.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-9 items-center gap-2 rounded-full pl-1 pr-2.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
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
