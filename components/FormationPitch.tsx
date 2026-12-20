import Link from "next/link";
import { playerHref } from "@/lib/recordHref";
import { familyName } from "@/lib/names";
import type { LineupRow } from "@/lib/queries";
import { pitchPlacement, PITCH_BAND_ORDER, type PitchPlacement } from "@/lib/placement";
import { ShirtBadge } from "@/components/ShirtBadge";
import { GoalMark, AssistMark, CardMark } from "@/components/MatchMarkers";

export { placeBand } from "@/lib/placement";

/** Per-player event lookups, keyed by player id. */
export type MatchMarks = {
  goals: Map<string, number>;
  assists: Map<string, number>;
  cards: Map<string, "yellow" | "red">;
};

const goalsFor = (marks: MatchMarks | undefined, id: string | null) => (id && marks ? (marks.goals.get(id) ?? 0) : 0);
const assistsFor = (marks: MatchMarks | undefined, id: string | null) =>
  id && marks ? (marks.assists.get(id) ?? 0) : 0;
const cardFor = (marks: MatchMarks | undefined, id: string | null) => (id && marks ? marks.cards.get(id) : undefined);

function PitchPlayer({
  p,
  at,
  marks,
  focusPlayerIds,
}: {
  p: LineupRow;
  at: PitchPlacement | null;
  marks?: MatchMarks;
  focusPlayerIds?: readonly string[];
}) {
  const goals = goalsFor(marks, p.player_id);
  const assists = assistsFor(marks, p.player_id);
  const card = cardFor(marks, p.player_id);
  const focused = !!p.player_id && focusPlayerIds?.includes(p.player_id);
  const className = `pitch-player${focused ? " is-focus" : focusPlayerIds?.length ? " is-context" : ""}`;
  const source =
    at?.via === "role"
      ? p.role
      : at?.via === "shirt"
        ? "Estimated from shirt number"
        : at
          ? `Usual position · ${p.typical_role ?? p.career_label ?? p.career_band}`
          : "Position unavailable";
  const title = [p.player_display_name, source].filter(Boolean).join(" · ");
  const node = (
    <>
      <span className="shirt-marks">
        <ShirtBadge number={p.shirt} goalkeeper={at?.band === "GK"} />
        {card && <CardMark type={card} className="absolute right-0 top-0" />}
      </span>
      <b>{familyName(p.player_display_name)}</b>
      <span className="sr-only">{source}</span>
      <span className="pitch-events">
        {goals > 0 && <GoalMark count={goals} />}
        {assists > 0 && <AssistMark count={assists} />}
        {p.sub_off != null && <span aria-label={`Off after ${p.sub_off} minutes`}>↓ {p.sub_off}′</span>}
      </span>
    </>
  );
  return p.player_id ? (
    <Link href={playerHref(p.player_id)} prefetch={false} title={title} className={className}>
      {node}
    </Link>
  ) : (
    <span title={title} className={className}>
      {node}
    </span>
  );
}

export function FormationPitch({
  starters,
  decade,
  marks,
  focusPlayerIds,
}: {
  starters: LineupRow[];
  decade: string | null;
  marks?: MatchMarks;
  focusPlayerIds?: readonly string[];
}) {
  const year = decade && /^\d{4}$/.test(decade) ? Number(decade) : null;
  const placed = starters.map((p) => ({ p, at: pitchPlacement(p, year) }));
  const bands = PITCH_BAND_ORDER.map((band) => ({
    band,
    players: placed
      .filter((x) => x.at?.band === band)
      .sort((a, b) => a.at!.lat - b.at!.lat || (a.p.shirt ?? 99) - (b.p.shirt ?? 99)),
  })).filter((row) => row.players.length);
  const unplaced = placed.filter((x) => !x.at);
  const estimated = placed.some((x) => x.at && x.at.via !== "role");
  const shape =
    starters.length === 11 && !unplaced.length && bands.find((b) => b.band === "GK")?.players.length === 1
      ? bands
          .filter((b) => b.band !== "GK")
          .reverse()
          .map((b) => b.players.length)
          .join("–")
      : null;
  const renderPlayer = ({ p, at }: (typeof placed)[number]) => (
    <PitchPlayer
      key={p.player_id ?? `${p.provider_id}-${p.player_display_name}`}
      p={p}
      at={at}
      marks={marks}
      focusPlayerIds={focusPlayerIds}
    />
  );
  return (
    <figure className="team-diagram">
      <figcaption>
        <b>{estimated ? "Estimated positions" : "Recorded positions"}</b>
        {shape && <span>{shape}</span>}
      </figcaption>
      <div className="team-pitch">
        <svg viewBox="0 0 100 150" preserveAspectRatio="none" className="pitch-lines" aria-hidden="true">
          <path d="M0 75H100M24 0V18H76V0M38 0V6H62V0M24 150V132H76V150M38 150V144H62V150" />
          <ellipse cx="50" cy="75" rx="13" ry="10" />
        </svg>
        {bands.map(({ band, players }) => (
          <div key={band} className="pitch-line" data-band={band}>
            {players.map(renderPlayer)}
          </div>
        ))}
      </div>
      {!!unplaced.length && (
        <div className="pt-3">
          <p className="paper-label">Position unknown</p>
          <div className="pitch-line">{unplaced.map(renderPlayer)}</div>
        </div>
      )}
      {estimated && (
        <p className="pitch-caption">
          {placed.some((x) => x.at?.via === "shirt")
            ? "Where a role is missing, the diagram uses period shirt numbering or a player’s usual position."
            : "Where the match sheet gives no role, the diagram uses the player’s usual position."}
        </p>
      )}
    </figure>
  );
}

function BenchRow({
  player,
  marks,
  meta,
  muted,
}: {
  player: LineupRow;
  marks?: MatchMarks;
  meta: string;
  muted: boolean;
}) {
  const goals = goalsFor(marks, player.player_id);
  const assists = assistsFor(marks, player.player_id);
  const card = cardFor(marks, player.player_id);
  const name = player.player_display_name;
  const body = (
    <span
      className={`flex min-w-0 flex-1 items-center gap-1 ${muted ? "text-ink-faint" : "text-ink group-hover:text-devil-bright"}`}
    >
      <span className="break-words">{name}</span>
      {goals > 0 && <GoalMark count={goals} />}
      {assists > 0 && <AssistMark count={assists} />}
    </span>
  );
  return (
    <li className="bench-player flex items-center gap-2 border-t border-line py-1.5 text-sm">
      <span className="relative inline-block shrink-0">
        <ShirtBadge number={player.shirt} muted={muted} />
        {card && <CardMark type={card} className="absolute -right-1.5 -top-1" />}
      </span>
      {player.player_id ? (
        <Link href={playerHref(player.player_id)} prefetch={false} className="group flex min-w-0 flex-1 items-center">
          {body}
        </Link>
      ) : (
        body
      )}
      <span className="stat-num shrink-0 text-[10px] text-ink-faint">{meta}</span>
    </li>
  );
}

/**
 * Vertical bench beside the pitch: used substitutes first (with the minute they
 * came on), then unused names with their shirt colour drained so the two read
 * apart at a glance.
 */
export function Bench({
  used,
  unused,
  marks,
}: {
  decade?: string | null;
  used: LineupRow[];
  unused: LineupRow[];
  marks?: MatchMarks;
}) {
  return (
    <div>
      <h3 className="display mb-3 text-lg">Substitutes</h3>
      <ul className="space-y-1.5">
        {used.map((p) => (
          <BenchRow
            key={p.player_id ?? `${p.provider_id}-${p.player_display_name}`}
            player={p}
            marks={marks}
            meta={p.sub_on != null ? `on ${p.sub_on}'` : "on"}
            muted={false}
          />
        ))}
        {unused.map((p) => (
          <BenchRow
            key={p.player_id ?? `${p.provider_id}-${p.player_display_name}`}
            player={p}
            marks={marks}
            meta="unused"
            muted
          />
        ))}
      </ul>
      {unused.length > 0 && (
        <p className="mt-2 text-[11px] text-ink-faint">Unused substitutes do not count towards appearances.</p>
      )}
    </div>
  );
}
