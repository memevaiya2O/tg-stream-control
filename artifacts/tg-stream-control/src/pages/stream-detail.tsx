import { useGetStream, useUpdateStream, useDeleteStream, useStartStream, useEndStream, useMuteStream, useUnmuteStream, useGetStreamQueue, useAddToQueue, useRemoveFromQueue, usePlayAudio, usePauseAudio, useResumeAudio, useSkipAudio, useStopAudio, useSetStreamVolume, useListAudio, getGetStreamQueryKey, getGetStreamQueueQueryKey, getListStreamsQueryKey } from "@workspace/api-client-react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  ArrowLeft, Radio, Mic, MicOff, Volume2, Play, Pause, SkipForward, Square, 
  Trash2, Settings, Plus, Music, Loader2, GripVertical
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";

export default function StreamDetail() {
  const { id } = useParams();
  const streamId = parseInt(id || "0", 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: stream, isLoading: streamLoading } = useGetStream(streamId, {
    query: {
      enabled: !!streamId,
      refetchInterval: (query: any) => (query.state.data?.status === 'live' ? 3000 : false)
    } as any
  });

  const { data: queue } = useGetStreamQueue(streamId, {
    query: { enabled: !!streamId } as any
  });

  const { data: audioLib } = useListAudio();

  // Mutations
  const updateStream = useUpdateStream();
  const deleteStream = useDeleteStream();
  const startStream = useStartStream();
  const endStream = useEndStream();
  const muteStream = useMuteStream();
  const unmuteStream = useUnmuteStream();
  const addToQueue = useAddToQueue();
  const removeFromQueue = useRemoveFromQueue();
  const playAudio = usePlayAudio();
  const pauseAudio = usePauseAudio();
  const resumeAudio = useResumeAudio();
  const skipAudio = useSkipAudio();
  const stopAudio = useStopAudio();
  const setVolume = useSetStreamVolume();

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");

  useEffect(() => {
    if (stream) {
      setEditTitle(stream.title);
      setEditDesc(stream.description || "");
    }
  }, [stream]);

  if (!streamId || streamLoading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!stream) {
    return <div className="p-8 text-center text-muted-foreground">Stream not found</div>;
  }

  const handleAction = (mutation: any, data?: any, successMsg?: string) => {
    mutation.mutate(data ? { id: streamId, data } : { id: streamId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetStreamQueryKey(streamId) });
        if (successMsg) toast({ title: successMsg });
      },
      onError: (err: any) => {
        toast({ title: "Action failed", description: err.message, variant: "destructive" });
      }
    });
  };

  const handleDelete = () => {
    deleteStream.mutate({ id: streamId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListStreamsQueryKey() });
        toast({ title: "Stream deleted" });
        setLocation("/streams");
      },
      onError: (err: any) => toast({ title: "Failed to delete", description: err.message, variant: "destructive" })
    });
  };

  const handleSaveEdit = () => {
    handleAction(updateStream, { title: editTitle, description: editDesc }, "Updated successfully");
    setIsEditing(false);
  };

  const isLive = stream.status === "live";

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => window.history.back()}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-2">
            {stream.chatPhotoUrl ? (
              <img src={stream.chatPhotoUrl} className="w-8 h-8 rounded-full" />
            ) : (
              <Radio className="w-6 h-6 text-muted-foreground" />
            )}
            <span className="font-medium text-muted-foreground">{stream.chatTitle}</span>
          </div>
        </div>
        
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="icon" className="rounded-full w-10 h-10">
              <Trash2 className="w-4 h-4" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Stream?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will delete the stream configuration and history.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      {/* Main Control Card */}
      <Card className={`border-2 transition-colors ${isLive ? "border-primary shadow-lg shadow-primary/10" : "border-border"}`}>
        <CardContent className="p-6 md:p-8 space-y-8">
          {/* Status & Title */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2">
                {isLive ? (
                  <Badge className="bg-primary hover:bg-primary px-3 py-1 text-sm font-bold">
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse mr-2" /> ON AIR
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="px-3 py-1 text-sm font-bold uppercase">
                    {stream.status}
                  </Badge>
                )}
              </div>
              
              {isEditing ? (
                <div className="space-y-2 pt-2">
                  <Input value={editTitle} onChange={e => setEditTitle(e.target.value)} className="font-bold text-xl" />
                  <Textarea value={editDesc} onChange={e => setEditDesc(e.target.value)} className="resize-none" />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleSaveEdit}>Save</Button>
                    <Button size="sm" variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <div className="pt-2 group cursor-pointer" onClick={() => setIsEditing(true)}>
                  <h1 className="text-3xl font-bold group-hover:text-primary transition-colors">{stream.title}</h1>
                  {stream.description && <p className="text-muted-foreground mt-2">{stream.description}</p>}
                </div>
              )}
            </div>

            {/* Master Start/End Button */}
            <div className="shrink-0 w-full md:w-auto">
              {isLive ? (
                <Button 
                  size="lg" 
                  variant="destructive" 
                  className="w-full md:w-40 h-16 text-lg font-bold shadow-lg"
                  onClick={() => handleAction(endStream)}
                  disabled={endStream.isPending}
                >
                  <Square className="w-5 h-5 mr-2 fill-current" /> END
                </Button>
              ) : stream.status !== 'ended' ? (
                <Button 
                  size="lg" 
                  className="w-full md:w-40 h-16 text-lg font-bold shadow-lg shadow-primary/20"
                  onClick={() => handleAction(startStream)}
                  disabled={startStream.isPending}
                >
                  <Radio className="w-5 h-5 mr-2" /> GO LIVE
                </Button>
              ) : null}
            </div>
          </div>

          {/* Controls row (Volume, Mute) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-secondary/30 p-6 rounded-xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm font-medium text-muted-foreground">
                <span className="flex items-center gap-2"><Volume2 className="w-4 h-4" /> Volume</span>
                <span>{stream.volume}%</span>
              </div>
              <Slider 
                min={0} max={200} step={1} 
                value={[stream.volume]}
                onValueCommit={(vals) => handleAction(setVolume, { volume: vals[0] })}
                className="py-2"
                disabled={!isLive}
              />
            </div>
            
            <div className="flex items-center justify-center md:justify-end gap-4">
              <Button 
                variant={stream.muted ? "destructive" : "secondary"} 
                size="lg"
                className="w-full md:w-auto h-12"
                onClick={() => handleAction(stream.muted ? unmuteStream : muteStream)}
                disabled={!isLive}
              >
                {stream.muted ? (
                  <><MicOff className="w-5 h-5 mr-2" /> Unmute</>
                ) : (
                  <><Mic className="w-5 h-5 mr-2" /> Mute</>
                )}
              </Button>
            </div>
          </div>

          {/* Now Playing */}
          {isLive && (() => {
            const currentTrack = audioLib?.find(a => a.id === stream.currentAudioId);
            const currentAudioTitle = currentTrack?.title;
            return (
            <div className="bg-card border border-border rounded-xl p-6 relative overflow-hidden">
              {currentAudioTitle && (
                <div className="absolute inset-0 bg-primary/5 opacity-50">
                  {/* CSS waveform animation background simulation */}
                  <div className="absolute bottom-0 left-0 right-0 h-1/2 flex items-end justify-around px-2 opacity-20">
                    {[...Array(20)].map((_, i) => (
                      <div key={i} className="w-[3%] bg-primary rounded-t-sm animate-pulse" style={{ height: `${Math.random() * 100}%`, animationDelay: `${i * 0.1}s` }} />
                    ))}
                  </div>
                </div>
              )}
              
              <div className="relative z-10">
                <div className="text-sm font-medium text-primary mb-2 flex items-center gap-2">
                  <Play className="w-4 h-4 fill-primary animate-pulse" /> Now Playing
                </div>
                <div className="text-xl font-bold truncate">
                  {currentAudioTitle || "Silence..."}
                </div>
                
                <div className="flex items-center justify-center gap-4 mt-6">
                  {/* Transport */}
                  <Button variant="secondary" size="icon" className="w-12 h-12 rounded-full" onClick={() => handleAction(pauseAudio)}>
                    <Pause className="w-5 h-5" />
                  </Button>
                  <Button className="w-16 h-16 rounded-full shadow-lg" onClick={() => handleAction(resumeAudio)}>
                    <Play className="w-6 h-6 fill-current" />
                  </Button>
                  <Button variant="secondary" size="icon" className="w-12 h-12 rounded-full" onClick={() => handleAction(skipAudio)}>
                    <SkipForward className="w-5 h-5" />
                  </Button>
                  <Button variant="secondary" size="icon" className="w-12 h-12 rounded-full" onClick={() => handleAction(stopAudio)}>
                    <Square className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </div>
            );
          })()}
        </CardContent>
      </Card>

      {/* Queue Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Music className="w-5 h-5" /> Queue
          </h2>
          
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm">
                <Plus className="w-4 h-4 mr-2" /> Add Track
              </Button>
            </SheetTrigger>
            <SheetContent className="w-full sm:max-w-md bg-card">
              <SheetHeader>
                <SheetTitle>Add to Queue</SheetTitle>
              </SheetHeader>
              <div className="mt-6 space-y-2">
                {audioLib?.map(audio => (
                  <div key={audio.id} className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-secondary/50">
                    <div className="truncate flex-1 pr-4">
                      <div className="font-medium text-sm truncate">{audio.title}</div>
                      <div className="text-xs text-muted-foreground truncate">{audio.artist}</div>
                    </div>
                    <Button size="sm" onClick={() => handleAction(addToQueue, { audioId: audio.id })}>
                      Add
                    </Button>
                  </div>
                ))}
                {audioLib?.length === 0 && (
                  <div className="text-center text-sm text-muted-foreground p-4">No audio tracks available.</div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>

        <div className="space-y-2">
          {queue?.length === 0 ? (
            <div className="p-8 text-center bg-secondary/20 rounded-xl border border-dashed border-border text-muted-foreground text-sm">
              Queue is empty.
            </div>
          ) : (
            queue?.map((item, index) => (
              <div key={item.id} className="flex items-center gap-3 p-3 bg-card border border-border rounded-lg group">
                <div className="text-muted-foreground w-6 text-center text-sm font-medium">
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{item.audio.title}</div>
                  <div className="text-xs text-muted-foreground truncate">{item.audio.artist}</div>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" className="w-8 h-8" onClick={() => handleAction(playAudio, { audioId: item.audioId })}>
                    <Play className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="w-8 h-8 text-destructive"
                    onClick={() => removeFromQueue.mutate(
                      { id: streamId, itemId: item.id } as any,
                      {
                        onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetStreamQueueQueryKey(streamId) }),
                        onError: (err: any) => toast({ title: "Failed", description: err.message, variant: "destructive" }),
                      }
                    )}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
