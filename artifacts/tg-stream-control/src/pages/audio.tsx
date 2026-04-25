import { useState } from "react";
import { useListAudio, useCreateAudio, useDeleteAudio, getListAudioQueryKey } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Loader2, Music, Trash2, Plus, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  artist: z.string().optional(),
  url: z.string().url("Must be a valid URL"),
  coverUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  durationSeconds: z.coerce.number().optional(),
});

export default function AudioLib() {
  const { data: audioTracks, isLoading } = useListAudio();
  const createAudio = useCreateAudio();
  const deleteAudio = useDeleteAudio();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      artist: "",
      url: "",
      coverUrl: "",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    createAudio.mutate({
      data: {
        title: values.title,
        artist: values.artist || undefined,
        url: values.url,
        coverUrl: values.coverUrl || undefined,
        durationSeconds: values.durationSeconds || undefined,
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAudioQueryKey() });
        toast({ title: "Audio added" });
        setOpen(false);
        form.reset();
      },
      onError: (err: any) => {
        toast({ title: "Failed to add audio", description: err.message, variant: "destructive" });
      }
    });
  };

  const handleDelete = (id: number) => {
    if (!confirm("Are you sure?")) return;
    deleteAudio.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAudioQueryKey() });
        toast({ title: "Audio deleted" });
      },
      onError: (err: any) => {
        toast({ title: "Failed to delete audio", description: err.message, variant: "destructive" });
      }
    });
  };

  const formatDuration = (seconds?: number | null) => {
    if (!seconds) return "--:--";
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Audio Library</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" /> Add Track
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md bg-card">
            <DialogHeader>
              <DialogTitle>Add Audio Track</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="url"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Audio File URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://..." {...field} className="bg-secondary/50" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input placeholder="Track title" {...field} className="bg-secondary/50" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="artist"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Artist (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Artist name" {...field} className="bg-secondary/50" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="coverUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cover Image URL (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="https://..." {...field} className="bg-secondary/50" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="durationSeconds"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Duration in seconds (Optional)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="180" {...field} className="bg-secondary/50" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="pt-4">
                  <Button type="submit" className="w-full" disabled={createAudio.isPending}>
                    {createAudio.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Save Track
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-8">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : audioTracks?.length === 0 ? (
        <div className="text-center p-12 text-muted-foreground bg-secondary/20 rounded-xl border border-dashed border-border">
          <Music className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium">No audio tracks</h3>
          <p className="text-sm mt-1">Upload your first track to get started.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {audioTracks?.map((track) => (
            <Card key={track.id} className="overflow-hidden border-primary/10 hover:border-primary/30 transition-colors group">
              <div className="aspect-square bg-secondary relative">
                {track.coverUrl ? (
                  <img src={track.coverUrl} className="w-full h-full object-cover" alt={track.title} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Music className="w-12 h-12 text-muted-foreground/30" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button variant="destructive" size="icon" onClick={() => handleDelete(track.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <div className="absolute bottom-2 right-2 bg-black/80 px-2 py-1 rounded text-xs flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {formatDuration(track.durationSeconds)}
                </div>
              </div>
              <CardContent className="p-3">
                <div className="font-semibold truncate" title={track.title}>{track.title}</div>
                <div className="text-sm text-muted-foreground truncate">{track.artist || 'Unknown Artist'}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
