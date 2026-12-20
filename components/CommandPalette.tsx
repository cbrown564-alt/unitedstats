"use client";
import { useBodyScrollLock } from "./mobile/useBodyScrollLock";
import { useFocusTrap } from "./mobile/useFocusTrap";
import { ACTIVATE_SIDEBAR_SEARCH_EVENT, OPEN_MOBILE_SEARCH_EVENT } from "@/lib/search/slashShortcut";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSiteSearch } from "./useSiteSearch";
import { SearchResults } from "./SearchResults";
import { SearchEmptyState } from "./SearchEmptyState";
import { SearchReshape } from "./SearchReshape";
import { pushRecent } from "@/lib/search/recents";
import { logSearchClick } from "@/lib/search/clientLog";
import { SEARCH_PLACEHOLDER } from "@/lib/search/examples";
import { keepComboboxFocus } from "./keepComboboxFocus";

/**
 * The ⌘K / Ctrl-K command palette: a centred overlay over the same engine the
 * header dropdown uses, so power users get a focus-trapping, full-keyboard search
 * from anywhere. Mounted once in the root layout.
 */
export function CommandPalette({ initialOpen = false }: { initialOpen?: boolean }) {
  const [open, setOpen] = useState(initialOpen);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(-1);
  const dialogRef = useRef<HTMLDivElement>(null);
  useBodyScrollLock(open);
  useFocusTrap(dialogRef,open);
  const router = useRouter();
  const baseId = useId();
  const listId = `${baseId}-list`;
  const optionId = (i: number) => `${baseId}-opt-${i}`;

  const { shaped, questions, entities, total, displayTotal, status, retry } = useSiteSearch(q);
  const ready = q.trim().length >= 2;
  const rows: { href: string }[] = [...shaped, ...questions, ...entities];
  const seeAllHref = `/search?q=${encodeURIComponent(q.trim())}`;

  const close = useCallback(() => {
    setOpen(false);
    setQ("");
    setActive(-1);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    const activate = () => { setOpen(true); };
    window.addEventListener(ACTIVATE_SIDEBAR_SEARCH_EVENT, activate);
    window.addEventListener(OPEN_MOBILE_SEARCH_EVENT, activate);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(ACTIVATE_SIDEBAR_SEARCH_EVENT, activate);
      window.removeEventListener(OPEN_MOBILE_SEARCH_EVENT, activate);
    };
  }, []);



  const onChange = (value: string) => {
    setQ(value);
    setActive(-1);
  };

  const select = (href: string) => {
    pushRecent(q);
    logSearchClick(q, href, total);
    close();
    if (href.startsWith("/record?")) window.location.assign(href);
    else router.push(href);
  };

  if (!open) return null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, rows.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, -1));
    } else if (e.key === "Enter") {
      if (status === "loading" || status === "error") { e.preventDefault(); return; }
      if (active >= 0 && rows[active]) select(rows[active].href);
      else if (ready) select(seeAllHref);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-sm"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        ref={dialogRef}
        onKeyDown={event=>{if(event.key==="Escape")close()}}
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        className="w-full max-w-xl max-h-[80dvh] overflow-auto border border-line bg-panel shadow-2xl"
      >
        <input
          type="search"
          role="combobox"
          aria-expanded
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? optionId(active) : undefined}
          value={q}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={SEARCH_PLACEHOLDER}
          aria-label="Search"
          className="w-full border-b border-line bg-transparent px-4 py-3.5 text-base placeholder:text-ink-faint focus:outline-none"
        />
        {ready && status === "loading" ? <p role="status" className="p-4 text-sm text-ink-dim">Searching the record…</p> : ready && status === "error" ? <div role="alert" className="p-4 text-sm"><p>Search could not load. Check your connection and try again.</p><button type="button" className="mt-2 min-h-11 text-devil-bright underline" onClick={retry}>Retry search</button></div> : ready && rows.length > 0 ? (
          <SearchResults
            shaped={shaped}
            questions={questions}
            entities={entities}
            query={q}
            active={active}
            listId={listId}
            optionId={optionId}
            onSelect={select}
            onHover={setActive}
            footer={
              <Link
                href={seeAllHref}
                onMouseDown={keepComboboxFocus}
                onClick={(e) => {
                  e.preventDefault();
                  select(seeAllHref);
                }}
                className="block border-t border-line px-4 py-2.5 text-sm font-medium text-devil-bright hover:bg-panel-2"
              >
                {displayTotal > 0
                  ? `See all ${displayTotal} result${displayTotal === 1 ? "" : "s"} →`
                  : "Open the results page →"}
              </Link>
            }
          />
        ) : ready ? (
          <SearchReshape
            query={q}
            seeAllHref={seeAllHref}
            onPick={(query) => {
              setQ(query);
              setActive(-1);
              dialogRef.current?.querySelector("input")?.focus();
            }}
            onSeeAll={() => select(seeAllHref)}
          />
        ) : (
          <SearchEmptyState onPick={setQ} />
        )}
        <div className="flex items-center gap-3 border-t border-line px-4 py-1.5 text-[10px] uppercase tracking-wider text-ink-faint">
          <span><kbd className="stat-num">↑↓</kbd> navigate</span>
          <span><kbd className="stat-num">↵</kbd> open</span>
          <span><kbd className="stat-num">esc</kbd> close</span>
        </div>
      </div>
    </div>
  );
}
