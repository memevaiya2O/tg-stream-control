import { useListActivity } from "@workspace/api-client-react";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";

export default function Activity() {
  const { data: activities, isLoading } = useListActivity({ limit: 50 });

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Activity Log</h1>

      {isLoading ? (
        <div className="flex justify-center p-8">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : activities?.length === 0 ? (
        <div className="text-center p-12 text-muted-foreground bg-secondary/20 rounded-xl border border-dashed border-border">
          No activity found.
        </div>
      ) : (
        <div className="space-y-4 relative before:absolute before:inset-y-0 before:left-4 before:w-0.5 before:bg-border ml-2 md:ml-0">
          {activities?.map((entry) => (
            <div key={entry.id} className="relative pl-10">
              <div className="absolute left-[11px] top-1.5 w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-background" />
              <div className="bg-card border border-border rounded-lg p-4 shadow-sm">
                <div className="text-sm font-medium">{entry.message}</div>
                <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                  <span className="bg-secondary px-2 py-0.5 rounded-md">{entry.kind}</span>
                  {entry.chatTitle && <span>• {entry.chatTitle}</span>}
                  <span>• {format(new Date(entry.createdAt), "MMM d, h:mm a")}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
