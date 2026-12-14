"use client";

import { useEffect } from "react";

/** Registers public/service-worker.js, which keeps card art and sounds for offline play. */
export default function RegisterServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/service-worker.js").catch(() => {});
  }, []);
  return null;
}
