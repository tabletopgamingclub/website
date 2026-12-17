"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

interface RotatingTextProps {
  words: readonly string[];
  intervalMs?: number;
  className?: string;
}

function subscribeToReducedMotion(onChange: () => void): () => void {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);

  media.addEventListener("change", onChange);

  return () => media.removeEventListener("change", onChange);
}

function getReducedMotion(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getServerReducedMotion(): boolean {
  return true;
}

export function RotatingText({ words, intervalMs = 2400, className = "" }: RotatingTextProps) {
  const [index, setIndex] = useState(0);
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotion,
    getServerReducedMotion,
  );

  useEffect(() => {
    if (reducedMotion || words.length < 2) {
      return;
    }

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % words.length);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [reducedMotion, words.length, intervalMs]);

  const word = reducedMotion ? words[0] : words[index];

  return (
    <span className={className}>
      <span className="sr-only">{words.join(", ")}</span>
      <span
        key={word}
        aria-hidden="true"
        className="inline-block animate-word-in motion-reduce:animate-none"
      >
        {word}
      </span>
    </span>
  );
}
