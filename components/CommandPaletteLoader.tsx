"use client";
import { ACTIVATE_SIDEBAR_SEARCH_EVENT, OPEN_MOBILE_SEARCH_EVENT } from "@/lib/search/slashShortcut";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { preloadCommandPalette } from "@/lib/preloadChunks";

const CommandPalette = dynamic<{ initialOpen?: boolean }>(
  () => import("./CommandPalette").then((mod) => mod.CommandPalette),
  { ssr: false },
);

export function CommandPaletteLoader() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (mounted) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        void preloadCommandPalette().then(() => setMounted(true));
      }
    };
    window.addEventListener("keydown", onKey);
    const activate = () => { void preloadCommandPalette().then(() => setMounted(true)); };
    window.addEventListener(ACTIVATE_SIDEBAR_SEARCH_EVENT, activate);
    window.addEventListener(OPEN_MOBILE_SEARCH_EVENT, activate);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(ACTIVATE_SIDEBAR_SEARCH_EVENT, activate);
      window.removeEventListener(OPEN_MOBILE_SEARCH_EVENT, activate);
    };
  }, [mounted]);

  return mounted ? <CommandPalette initialOpen /> : null;
}
