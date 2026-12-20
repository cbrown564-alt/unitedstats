"use client";

import { useEffect } from "react";
import {
  focusSlashSearch,
  isEditableTarget,
  isSlashKey,
  requestMobileSearchOpen,
  requestSidebarSearchActivation,
} from "@/lib/search/slashShortcut";

/**
 * Global "/" shortcut — focus a visible page search field when one exists,
 * otherwise open the masthead search dialog.
 */
export function SlashSearchShortcut() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isSlashKey(e) || isEditableTarget(document.activeElement)) return;
      e.preventDefault();
      if (focusSlashSearch()) return;
      if (window.matchMedia("(min-width: 1024px)").matches) {
        requestSidebarSearchActivation();
      } else {
        requestMobileSearchOpen();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return null;
}
