import type { Stream } from "@workspace/db";

export function serializeStream(s: Stream): any {
  return {
    id: s.id,
    chatId: s.chatId,
    chatTitle: s.chatTitle,
    chatPhotoUrl: s.chatPhotoUrl,
    title: s.title,
    description: s.description,
    status: s.status,
    scheduledAt: s.scheduledAt ? s.scheduledAt.toISOString() : null,
    startedAt: s.startedAt ? s.startedAt.toISOString() : null,
    endedAt: s.endedAt ? s.endedAt.toISOString() : null,
    autoStart: s.autoStart,
    loopQueue: s.loopQueue,
    muted: s.muted,
    volume: s.volume,
    playbackState: s.playbackState,
    currentAudioId: s.currentAudioId,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  };
}
