import { CirclesThreeIcon } from "@phosphor-icons/react";
import { ThemeToggle } from "@widgets/ThemeToggle";
import { Dock } from "@widgets/Dock";
import { useGitHubUser } from "@/hooks/GitHub";

type NavbarProps = {
  title?: string;
};

export function Navbar({ title = "MyHub" }: NavbarProps) {
  const { data: user } = useGitHubUser();

  return (
    <header id="navbar" className="flex items-center px-6 md:px-6 py-2 md:py-2 shell-chrome">
      <div className="flex shrink-0 items-center">
        <span className="flex items-center gap-2 select-none">
          <CirclesThreeIcon size={16} weight="thin" className="opacity-60" />
          <span className="font-heading font-bold text-sm tracking-widest">{title}</span>
        </span>
      </div>

      <div className="flex min-w-0 flex-1 items-center justify-center">
        <Dock id="header-dock" />
      </div>

      <div className="flex shrink-0 items-center justify-end gap-2">
        <ThemeToggle />
        {user && (
          <a
            id="navbar-profile"
            href={user.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:bg-accent pr-2.5 pl-1 rounded-full h-9 text-muted-foreground hover:text-foreground text-sm transition-colors"
          >
            <img src={user.avatarUrl} alt={user.login} className="rounded-full size-6 shrink-0" />
            <span className="hidden sm:inline">{user.login}</span>
          </a>
        )}
      </div>
    </header>
  );
}
