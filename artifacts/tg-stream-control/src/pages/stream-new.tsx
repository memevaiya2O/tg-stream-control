import { useState } from "react";
import { useLocation } from "wouter";
import { useListChats, useCreateStream, getListStreamsQueryKey } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

const formSchema = z.object({
  chatId: z.string().min(1, "Please select a channel or group"),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  scheduledAt: z.string().optional(),
  autoStart: z.boolean(),
  loopQueue: z.boolean(),
});

export default function StreamNew() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: chats, isLoading: chatsLoading } = useListChats();
  const createStream = useCreateStream();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      chatId: "",
      title: "",
      description: "",
      scheduledAt: "",
      autoStart: false,
      loopQueue: true,
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const selectedChat = chats?.find(c => c.id === values.chatId);
    if (!selectedChat) return;

    createStream.mutate({
      data: {
        chatId: selectedChat.id,
        chatTitle: selectedChat.title,
        chatPhotoUrl: selectedChat.photoUrl,
        title: values.title,
        description: values.description || undefined,
        scheduledAt: values.scheduledAt ? new Date(values.scheduledAt).toISOString() : undefined,
        autoStart: values.autoStart,
        loopQueue: values.loopQueue,
      }
    }, {
      onSuccess: (stream) => {
        queryClient.invalidateQueries({ queryKey: getListStreamsQueryKey() });
        toast({ title: "Stream created" });
        setLocation(`/streams/${stream.id}`);
      },
      onError: (err: any) => {
        toast({ title: "Failed to create stream", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => window.history.back()}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-2xl font-bold">New Stream</h1>
      </div>

      <Card className="bg-card border-primary/20">
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <FormField
                control={form.control}
                name="chatId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Channel / Group</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-secondary/50">
                          {chatsLoading ? (
                            <div className="flex items-center"><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Loading chats...</div>
                          ) : (
                            <SelectValue placeholder="Select where to stream" />
                          )}
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {chats?.map(chat => (
                          <SelectItem key={chat.id} value={chat.id}>
                            {chat.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stream Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Morning Radio Show" {...field} className="bg-secondary/50" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (Optional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="What is this stream about?" {...field} className="bg-secondary/50 resize-none" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="scheduledAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Schedule Date & Time (Optional)</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" {...field} className="bg-secondary/50 block w-full" />
                    </FormControl>
                    <FormDescription>Leave blank to start manually</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-4 pt-4 border-t border-border">
                <FormField
                  control={form.control}
                  name="autoStart"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border p-4 bg-secondary/20">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Auto-Start</FormLabel>
                        <FormDescription>
                          Start automatically at scheduled time
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="loopQueue"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border p-4 bg-secondary/20">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Loop Queue</FormLabel>
                        <FormDescription>
                          Restart the playlist when it ends
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <div className="pt-4">
                <Button type="submit" className="w-full h-12 text-lg" disabled={createStream.isPending}>
                  {createStream.isPending ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : null}
                  Create Stream
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
