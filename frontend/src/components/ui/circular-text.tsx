const RADIUS = 80;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function getTextLength(text: string): number {
  const characters = Array.from(text).length;

  return (CIRCUMFERENCE * characters) / (characters + 1);
}

interface CircularTextProps {
  text: string;
  pathId: string;
  durationSeconds?: number;
  className?: string;
}

export function CircularText({
  text,
  pathId,
  durationSeconds = 24,
  className = "",
}: CircularTextProps) {
  const content = text.trim();

  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      className={`animate-spin motion-reduce:animate-none ${className}`}
      style={{ animationDuration: `${durationSeconds}s`, animationDirection: "reverse" }}
    >
      <defs>
        <path
          id={pathId}
          d={`M 100,100 m -${RADIUS},0 a ${RADIUS},${RADIUS} 0 1,1 ${RADIUS * 2},0 a ${RADIUS},${RADIUS} 0 1,1 -${RADIUS * 2},0`}
        />
      </defs>
      <text className="fill-current text-[13px] font-semibold tracking-[0.2em] uppercase">
        <textPath href={`#${pathId}`} textLength={getTextLength(content)} lengthAdjust="spacing">
          {content}
        </textPath>
      </text>
    </svg>
  );
}
