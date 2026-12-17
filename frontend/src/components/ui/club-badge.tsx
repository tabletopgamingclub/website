import Image from "next/image";

import { CircularText } from "./circular-text";

interface ClubBadgeProps {
  className?: string;
}

export function ClubBadge({ className = "" }: ClubBadgeProps) {
  return (
    <div aria-hidden="true" className={`relative ${className}`}>
      <CircularText
        pathId="club-badge-path"
        text="Club Lúdico • Juegos • Comunidad • "
        className="absolute inset-0 size-full text-primary"
      />
      <Image
        src="/brand/clu-logo.png"
        alt=""
        width={256}
        height={256}
        priority
        className="absolute inset-[19%] size-[62%]"
      />
    </div>
  );
}
