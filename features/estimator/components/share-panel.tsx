import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { startSharing, stopSharing } from "../actions/share-budget";

interface SharePanelProps {
  budgetId: string;
  /** Full URL of the active share link, or null when the budget is not shared. */
  shareUrl: string | null;
}

export function SharePanel({ budgetId, shareUrl }: SharePanelProps) {
  const idField = <input type="hidden" name="id" value={budgetId} />;

  if (!shareUrl) {
    return (
      <form action={startSharing} className="grid gap-2 rounded-3xl bg-card p-5 ring-1 ring-primary/10">
        {idField}
        <p className="text-sm text-muted-foreground">Not shared. Only you can see this budget.</p>
        <Button type="submit" variant="cta" className="w-fit font-bold">
          Create share link
        </Button>
      </form>
    );
  }

  return (
    <form action={stopSharing} className="grid gap-2 rounded-3xl bg-card p-5 ring-1 ring-primary/10">
      {idField}
      <p className="text-sm text-muted-foreground">
        Anyone with this link can view the budget as saved. They cannot edit it.
      </p>
      <Input readOnly value={shareUrl} aria-label="Share link" />
      <Button type="submit" variant="outline" className="w-fit">
        Stop sharing
      </Button>
    </form>
  );
}
