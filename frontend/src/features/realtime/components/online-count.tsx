"use client";

import { useState } from "react";

import { useRealtime } from "../realtime-provider";

export function OnlineCount() {
  const [count, setCount] = useState<number | null>(null);

  useRealtime("presence", (message) => {
    setCount(message.count);
  });

  if (count === null) {
    return null;
  }

  return (
    <p role="status" className="flex items-center gap-2 text-sm">
      <span aria-hidden="true" className="size-2.5 rounded-full bg-success" />
      {count === 1 ? "1 miembro conectado" : `${count} miembros conectados`}
    </p>
  );
}
