
import { WorkspaceCard, type WorkspaceCardData } from "@/components/WorkspaceCard";

export function RecentWorkspaces({
  workspace,
}: {
  workspace: WorkspaceCardData[];
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {workspace.map((item) => (
        <WorkspaceCard key={item.id} workspace={item} showStatus />
      ))}
    </div>
  );
}