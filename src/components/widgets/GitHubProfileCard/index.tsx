import { FolderIcon, UsersIcon } from "@phosphor-icons/react";
import { useGitHubUser } from "@/hooks/GitHub";

interface GitHubProfileCardProps {
  id: string;
}

export function GitHubProfileCard({ id }: GitHubProfileCardProps) {
  const { data: user, isLoading } = useGitHubUser();

  if (isLoading || !user) {
    return (
      <div id={id} className="h-36 shrink-0 animate-pulse rounded-xl border border-border bg-card" />
    );
  }

  return (
    <a
      id={id}
      href={user.htmlUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex shrink-0 flex-col gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:bg-accent/40"
    >
      <div className="flex items-center gap-3">
        <img src={user.avatarUrl} alt={user.login} className="size-12 shrink-0 rounded-full" />
        <div className="min-w-0">
          <p className="truncate font-heading text-sm font-bold">{user.name ?? user.login}</p>
          <p className="truncate text-xs text-muted-foreground">@{user.login}</p>
        </div>
      </div>
      {user.bio && (
        <p className="line-clamp-2 text-xs leading-snug text-muted-foreground">{user.bio}</p>
      )}
      <div className="flex items-center gap-4 border-t border-border pt-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <FolderIcon weight="bold" className="size-3.5" />
          {user.publicRepos} repos
        </span>
        <span className="flex items-center gap-1.5">
          <UsersIcon weight="bold" className="size-3.5" />
          {user.followers} seguidores
        </span>
      </div>
    </a>
  );
}
