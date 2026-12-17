"use client";

import { RouteError } from "@/components/ui/route-error";

export default function ErrorPage(props: { error: unknown; retry: () => void }) {
  return <RouteError {...props} />;
}
