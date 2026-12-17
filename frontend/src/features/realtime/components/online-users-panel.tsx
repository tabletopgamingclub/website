"use client";

import { useState } from "react";

import type { OnlineUserMessage } from "../messages";
import { useRealtime } from "../realtime-provider";

interface OnlineUsersPanelProps {
  initialUsers: OnlineUserMessage[] | null;
}

export function OnlineUsersPanel({ initialUsers }: OnlineUsersPanelProps) {
  const [users, setUsers] = useState(initialUsers);

  useRealtime("presence:users", (message) => {
    setUsers(message.users);
  });

  return (
    <section aria-labelledby="conectados" className="rounded-xl border border-border p-5">
      <h2 id="conectados" className="flex items-center gap-2 text-lg font-semibold">
        <span aria-hidden="true" className="size-2.5 rounded-full bg-success" />
        Conectados ahora
        {users ? <span className="text-sm font-normal opacity-70">({users.length})</span> : null}
      </h2>
      {users === null ? (
        <p className="mt-3 text-sm opacity-70">No se pudo obtener quién está conectado.</p>
      ) : users.length === 0 ? (
        <p className="mt-3 text-sm opacity-70">No hay nadie conectado.</p>
      ) : (
        <ul aria-live="polite" className="mt-3 flex flex-wrap gap-2">
          {users.map((user) => (
            <li
              key={user.id}
              className="rounded-full border border-border-strong px-3 py-1 text-sm"
              title={`@${user.username}`}
            >
              {user.name}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
