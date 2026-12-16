import { redirect } from "next/navigation";

import { requireSession } from "@/lib/guards";
import { getUserPanelPath } from "@/lib/user-paths";

export default async function UserPanelEntryPage() {
  const { user } = await requireSession();

  redirect(getUserPanelPath(user.username));
}
