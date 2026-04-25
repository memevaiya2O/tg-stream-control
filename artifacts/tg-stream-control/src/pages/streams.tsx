import { useState } from "react";
import { Link } from "wouter";
import { useListStreams } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Radio, Calendar, PlaySquare, CheckCircle2, Loader2 } from "lucide-react";
import type { ListStreamsStatus } from "@workspace/api-client-react";

export default function Streams() {
  const [status, setStatus] = useState<ListStreamsStatus>("all");
  const { data: streams, isLoading } = useListStreams({ status });

  const getStatusBadge = (s: string) => {
    switch (s) {
      case "live":
        return <Badge variant="default" className="bg-primary hover:bg-primary"><Radio className="w-3 h-3 mr-1 animate-pulse" /> Live</Badge>;
      case "scheduled":
        return <Badge variant="secondary"><Calendar className="w-3 h-3 mr-1" /> Scheduled</Badge>;
      case "ended":
        return <Badge variant="outline" className="text-muted-foreground"><CheckCircle2 className="w-3 h-3 mr-1" /> Ended</Badge>;
      default:
        return <Badge variant="outline">{s}</Badge>;
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Streams</h1>
      </div>

      <Tabs value={status} onValueChange={(v) => setStatus(v as ListStreamsStatus)}>
        <TabsList className="bg-secondary/50 w-full md:w-auto overflow-x-auto justify-start">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
          <TabsTrigger value="live">Live</TabsTrigger>
          <TabsTrigger value="ended">Ended</TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading ? (
        <div className="flex justify-center p-8">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : streams?.length === 0 ? (
        <div className="text-center p-12 bg-secondary/20 rounded-xl border border-border border-dashed">
          <PlaySquare className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium">No streams found</h3>
          <p className="text-sm text-muted-foreground mt-1 mb-4">You don't have any streams in this category.</p>
          <Link href="/streams/new" className="text-primary hover:underline font-medium">
            Create your first stream
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {streams?.map((stream) => (
            <Link key={stream.id} href={`/streams/${stream.id}`}>
              <Card className="hover:bg-secondary transition-colors cursor-pointer h-full border-primary/10 hover:border-primary/30">
                <CardContent className="p-4 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-4">
                    {getStatusBadge(stream.status)}
                    {stream.scheduledAt && stream.status === "scheduled" && (
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(stream.scheduledAt), "MMM d, h:mm a")}
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold text-lg line-clamp-1 mb-1">{stream.title}</h3>
                  <div className="flex items-center gap-2 mt-auto pt-4 text-sm text-muted-foreground">
                    {stream.chatPhotoUrl ? (
                      <img src={stream.chatPhotoUrl} className="w-5 h-5 rounded-full" />
                    ) : (
                      <Radio className="w-4 h-4" />
                    )}
                    <span className="truncate">{stream.chatTitle}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
