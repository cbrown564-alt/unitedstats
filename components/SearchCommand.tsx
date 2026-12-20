"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSiteSearch } from "./useSiteSearch";
import { SearchResults } from "./SearchResults";
import { SearchEmptyState } from "./SearchEmptyState";
import { SearchReshape } from "./SearchReshape";
import { pushRecent } from "@/lib/search/recents";
import { logSearchClick } from "@/lib/search/clientLog";
import { useRotatingPlaceholder } from "./useRotatingPlaceholder";
import { SEARCH_PLACEHOLDER, MOBILE_SEARCH_PLACEHOLDER } from "@/lib/search/examples";
import type { SearchEntity } from "@/lib/search";
import { entityMatchesHref } from "@/lib/search/matchesHref";
import { queryString } from "@/lib/url";
import { keepComboboxFocus } from "./keepComboboxFocus";

export function SearchCommand({
  autoFocusKey = true,
  autoFocusOnMount = false,
  compact = false,
  fullWidth = false,
  forMatches = false,
  placeholder,
  onNavigate,
  onDismiss,
  inputClassName,
  dropdownClassName,
  /** Full-width mobile overlay — prominent input, in-flow results, minimal empty state. */
  mobileOverlay = false,
  /** Inline search in the narrow-shell bottom pill — results open upward from the field. */
  pillSearch = false,
  commandInputRef,
}: {
  autoFocusKey?: boolean;
  /** Focus the input as soon as it mounts (used by the mobile header panel). */
  autoFocusOnMount?: boolean;
  /** Slimmer styling and shorter placeholder for the persistent header search. */
  compact?: boolean;
  /** Span the full container width (hero / Matches page). */
  fullWidth?: boolean;
  /** On `/matches`, route picks into filter chips instead of entity pages or `/search`. */
  forMatches?: boolean;
  placeholder?: string;
  /** Fired when a result is chosen, so a wrapping panel can close itself. */
  onNavigate?: () => void;
  /** Fired when the field loses focus and nothing inside the command took it. */
  onDismiss?: () => void;
  /** Extra classes merged onto the input element. */
  inputClassName?: string;
  /** Override the results panel positioning/sizing (e.g. sidebar search). */
  dropdownClassName?: string;
  mobileOverlay?: boolean;
  pillSearch?: boolean;
  commandInputRef?: RefObject<HTMLInputElement | null>;
}) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(mobileOverlay);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const onDismissRef = useRef(onDismiss);
  const router = useRouter();
  const baseId = useId();
  const listId = `${baseId}-list`;
  const optionId = (i: number) => `${baseId}-opt-${i}`;

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  const { shaped, questions, entities, total, displayTotal, status, retry } = useSiteSearch(q);
  const ready = q.trim().length >= 2;
  const rows: { href: string; entity?: SearchEntity }[] = [
    ...shaped.map((s) => ({ href: s.href })),
    ...questions.map((e) => ({ href: e.href, entity: e })),
    ...entities.map((e) => ({ href: e.href, entity: e })),
  ];
  const hasResults = rows.length > 0;
  const seeAllHref = `/search?q=${encodeURIComponent(q.trim())}`;

  // The big hero/discover field teaches itself with a rotating example; the compact
  // header search and any caller-supplied placeholder stay fixed.
  const mobileChrome = mobileOverlay || pillSearch;
  const exampleQ = useRotatingPlaceholder(!placeholder && !compact && !mobileChrome && q === "");
  const computedPlaceholder =
    placeholder ??
    (mobileChrome ? MOBILE_SEARCH_PLACEHOLDER : compact ? SEARCH_PLACEHOLDER : `Try “${exampleQ}”`);

  const resolveHref = (href: string, entity?: SearchEntity) => {
    if (!forMatches) return href;
    if (href.startsWith("/matches") || href.startsWith("/match/")) return href;
    if (entity) return entityMatchesHref(entity);
    return href;
  };

  const defaultMatchesHref = () => {
    if (shaped[0]) return shaped[0].href;
    if (entities[0]) return entityMatchesHref(entities[0]);
    return `/matches${queryString({ q: q.trim() })}`;
  };

  const onChange = (value: string) => {
    setQ(value);
    setActive(-1);
    setOpen(true);
  };

  const select = (href: string, entity?: SearchEntity) => {
    const destination = resolveHref(href, entity);
    pushRecent(q);
    logSearchClick(q, destination, total);
    setOpen(false);
    setQ("");
    if (destination.startsWith("/record?")) window.location.assign(destination);
    else router.push(destination);
    onNavigate?.();
  };

  useEffect(() => {
    if (autoFocusOnMount) inputRef.current?.focus();
  }, [autoFocusOnMount]);

  useEffect(() => {
    if (mobileOverlay) return;
    const onClickOutside = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
        onDismissRef.current?.();
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [mobileOverlay]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, rows.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, -1));
    } else if (e.key === "Enter") {
      if (status === "loading" || status === "error") { e.preventDefault(); return; }
      // a highlighted row wins; otherwise Enter opens the full results page
      if (active >= 0 && rows[active]) select(rows[active].href, rows[active].entity);
      else if (ready) select(forMatches ? defaultMatchesHref() : seeAllHref);
    } else if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  const onInputBlur = () => {
    if (mobileOverlay) return;
    // Safari often omits relatedTarget on blur; defer and re-check focus inside the box.
    window.setTimeout(() => {
      if (!boxRef.current?.contains(document.activeElement)) {
        setOpen(false);
        onDismissRef.current?.();
      }
    }, 0);
  };

  const pickQuery = (query: string) => {
    setQ(query);
    setActive(-1);
    setOpen(true);
    inputRef.current?.focus();
  };

  const compactInputClass =
    "w-full rounded-md border border-line bg-panel px-3 py-1.5 text-sm placeholder:text-ink-dim focus:border-devil focus:outline-none";

  const compactDropdownClass =
    "absolute right-0 z-40 mt-1 w-full overflow-hidden rounded-lg border border-line bg-panel shadow-xl sm:w-96";
  const defaultDropdownClass = compact ? compactDropdownClass : compactDropdownClass.replace(" sm:w-96", "");

  const resolvedInputClass = pillSearch
    ? (inputClassName ?? "mobile-pill-search-input w-full")
    : mobileOverlay
      ? (inputClassName ?? "mobile-search-input w-full")
      : compact
        ? (inputClassName ?? compactInputClass)
        : forMatches
          ? "w-full rounded-lg border border-line bg-panel px-4 py-2.5 text-sm placeholder:text-ink-dim focus:border-devil focus:outline-none"
          : "w-full bg-panel border border-line rounded-lg px-4 py-2.5 text-sm placeholder:text-ink-faint focus:outline-none focus:border-devil";

  const panelClass = pillSearch
    ? (dropdownClassName ?? "mobile-pill-search-results")
    : mobileOverlay
      ? (dropdownClassName ?? "mobile-search-results")
      : (dropdownClassName ?? defaultDropdownClass);

  const setInputRef = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (commandInputRef) commandInputRef.current = node;
  };

  return (
    <div
      ref={boxRef}
      className={[
        pillSearch ? "mobile-pill-search-slot" : "relative",
        mobileOverlay || pillSearch || compact || fullWidth ? "w-full" : "max-w-xl",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <input
        ref={setInputRef}
        data-slash-search=""
        data-pill-search-input={pillSearch ? "" : undefined}
        type="search"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? optionId(active) : undefined}
        value={q}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setOpen(true)}
        onBlur={onInputBlur}
        onKeyDown={onKeyDown}
        placeholder={computedPlaceholder}
        aria-label="Search players, opponents, seasons, managers, stadiums, and shaped questions"
        className={resolvedInputClass}
      />
      {open && (
        <div className={panelClass} onMouseDown={keepComboboxFocus}>
          {ready && status === "loading" ? <p role="status" className="p-4 text-sm text-ink-dim">Searching the record…</p> : ready && status === "error" ? <div role="alert" className="p-4 text-sm"><p>Search could not load. Check your connection and try again.</p><button type="button" className="mt-2 min-h-11 text-devil-bright underline" onClick={retry}>Retry search</button></div> : ready && hasResults ? (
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
              hideCoverage={mobileChrome}
              hideCoverageBelowSm={!mobileChrome}
              detailBelow={mobileChrome || forMatches}
              footer={
                forMatches ? undefined : (
                  <Link
                    href={seeAllHref}
                    onMouseDown={keepComboboxFocus}
                    onClick={(e) => {
                      e.preventDefault();
                      select(seeAllHref);
                    }}
                    className="block border-t border-line px-4 py-2 text-xs font-medium text-devil-bright hover:bg-panel-2"
                  >
                    {displayTotal > 0
                      ? `See all ${displayTotal} result${displayTotal === 1 ? "" : "s"} →`
                      : "Open the results page →"}
                  </Link>
                )
              }
            />
          ) : ready ? (
            <SearchReshape
              query={q}
              seeAllHref={seeAllHref}
              variant={mobileChrome ? "mobile" : "default"}
              onPick={pickQuery}
              onSeeAll={() => select(forMatches ? defaultMatchesHref() : seeAllHref)}
            />
          ) : (
            <SearchEmptyState variant={mobileChrome ? "mobile" : "default"} onPick={pickQuery} />
          )}
        </div>
      )}
    </div>
  );
}
