import { useGetDashboardStats, useGetLiveStreams, useGetUpcomingStreams, useListActivity } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Clock, Headphones, Radio } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: stats } = useGetDashboardStats();
  const { data: liveStreams } = useGetLiveStreams({ query: { refetchInterval: 5000 } as any });
  const { data: upcomingStreams } = useGetUpcomingStreams();
  const { data: activities } = useListActivity({ limit: 5 });

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-5xl mx-auto">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-card">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Radio className="w-4 h-4 text-primary" /> Live Now
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold">{stats?.liveNow || 0}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-card">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-500" /> Scheduled
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold">{stats?.scheduledCount || 0}</div>
          </CardContent>
        </Card>

        <Card className="bg-card">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Headphones className="w-4 h-4 text-emerald-500" /> Tracks
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold">{stats?.audioCount || 0}</div>
          </CardContent>
        </Card>

        <Card className="bg-card">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-500" /> Listened (m)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold">{stats?.totalListenedMinutes || 0}</div>
          </CardContent>
        </Card>
      </div>

      {liveStreams && liveStreams.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            Live Now
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {liveStreams.map(stream => (
              <Link key={stream.id} href={`/streams/${stream.id}`}>
                <Card className="hover:bg-secondary transition-colors cursor-pointer border-primary/20">
                  <CardContent className="p-4 flex items-center gap-4">
                    {stream.chatPhotoUrl ? (
                      <img src={stream.chatPhotoUrl} className="w-12 h-12 rounded-full" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
                        <Radio className="w-6 h-6 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold truncate">{stream.title}</div>
                      <div className="text-sm text-muted-foreground truncate">{stream.chatTitle}</div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Upcoming</h2>
          <div className="space-y-3">
            {upcomingStreams?.length === 0 && (
              <div className="text-muted-foreground text-sm p-4 text-center bg-secondary rounded-lg">
                No upcoming streams
              </div>
            )}
            {upcomingStreams?.map(stream => (
              <Link key={stream.id} href={`/streams/${stream.id}`}>
                <Card className="hover:bg-secondary transition-colors cursor-pointer">
                  <CardContent className="p-4">
                    <div className="font-semibold">{stream.title}</div>
                    <div className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
                      <Clock className="w-4 h-4" /> 
                      {stream.scheduledAt ? format(new Date(stream.scheduledAt), "MMM d, h:mm a") : "Unscheduled"}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold">Recent Activity</h2>
          <div className="space-y-3">
            {activities?.length === 0 && (
              <div className="text-muted-foreground text-sm p-4 text-center bg-secondary rounded-lg">
                No recent activity
              </div>
            )}
            {activities?.map(activity => (
              <div key={activity.id} className="text-sm flex items-start gap-3 p-3 bg-secondary rounded-lg">
                <div className="w-2 h-2 mt-1.5 rounded-full bg-primary/50 shrink-0" />
                <div>
                  <div>{activity.message}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {format(new Date(activity.createdAt), "MMM d, h:mm a")}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
