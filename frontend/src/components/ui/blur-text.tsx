import type { CSSProperties } from "react";

interface BlurTextProps {
  text: string;
  staggerMs?: number;
}

export function BlurText({ text, staggerMs = 120 }: BlurTextProps) {
  const words = text.split(" ");

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, index) => {
          const style: CSSProperties = { animationDelay: `${index * staggerMs}ms` };

          return (
            <span key={`${word}-${index}`}>
              <span
                className="inline-block animate-blur-in motion-reduce:animate-none"
                style={style}
              >
                {word}
              </span>
              {index < words.length - 1 ? " " : null}
            </span>
          );
        })}
      </span>
    </>
  );
}
