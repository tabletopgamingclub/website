import type { ReactNode } from "react";

/**
 * Shell persistente del panel. La autorización se valida en cada página y
 * acción que accede a datos: este layout no debe ser el único control de acceso.
 */
export default function StudioLayout({ children }: { children: ReactNode }) {
  return <div className="flex flex-1 flex-col">{children}</div>;
}
