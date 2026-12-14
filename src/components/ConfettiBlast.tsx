"use client";

import { confetti } from "dom-confetti";
import { useEffect, useRef } from "react";
import { confettiConfig } from "@/constants";
import useStore, { selectAllMatchesFound } from "@/store";

export default function ConfettiBlast() {
  const allMatchesFound = useStore(selectAllMatchesFound);
  const containerRef = useRef<HTMLDivElement>(null);
  const wasActive = useRef(allMatchesFound);

  // Burst once each time the last pair is found.
  useEffect(() => {
    if (allMatchesFound && !wasActive.current && containerRef.current) {
      confetti(containerRef.current, confettiConfig);
    }
    wasActive.current = allMatchesFound;
  }, [allMatchesFound]);

  return (
    <div className="confetti">
      <div ref={containerRef} />
    </div>
  );
}
