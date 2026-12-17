"use client";

import { useState } from "react";

import { formatAttendeesCount } from "@/features/events/event-attendance";

import { useRealtime } from "../realtime-provider";

interface LiveAttendeesCountProps {
  eventId: string;
  initialCount: number;
  variant?: "long" | "short";
}

function formatShort(count: number): string {
  return count === 1 ? "1 anotado" : `${count} anotados`;
}

export function LiveAttendeesCount({
  eventId,
  initialCount,
  variant = "long",
}: LiveAttendeesCountProps) {
  const [live, setLive] = useState<{ initial: number; count: number } | null>(null);

  useRealtime("attendance", (message) => {
    if (message.eventId === eventId) {
      setLive({ initial: initialCount, count: message.count });
    }
  });

  const count = live && live.initial === initialCount ? live.count : initialCount;

  return <>{variant === "short" ? formatShort(count) : formatAttendeesCount(count)}</>;
}
