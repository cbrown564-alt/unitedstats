import Link from "next/link";
import { EditionLine } from "./Annual";
import { fmtDate, fmtNum } from "@/lib/format";
import { matchHref, seasonHref, playerHref } from "@/lib/publishedHref";
import type { MatchRow } from "@/lib/queries";

import { wembleyFinal } from "./match/MatchReport";
const season = "1967-68";

export function BestProfile({
  apps,
  goals,
  recordedApps,
  debut,
  latest,
  haul,
  peak,
  rank,
  correction,
}: {
  apps: number;
  goals: number;
  recordedApps: number;
  debut: MatchRow | null;
  latest: MatchRow | null;
  haul?: MatchRow & { goals: number };
  peak?: { apps: number; goals: number };
  rank?: number;
  correction: string;
}) {
  const landmarks = [
    { label: "First appearance", match: debut },
    {
      label: "European Cup final",
      match: { id: wembleyFinal, date: "1968-05-29", opponent_name: "Benfica" },
    },
    { label: haul && `${haul.goals} goals in one match`, match: haul },
    { label: "Last appearance", match: latest },
  ];
  return (
    <header className="annual">
      <EditionLine path="/player/george-best" title="George Best — Manchester United record">
        Player profile · Winger · <span className="archive-date">1963–74</span>
      </EditionLine>
      <div className="annual-profile">
        <figure>
          <img src="/media/journey/george-best.webp" alt="George Best" width="600" height="600" />
          <figcaption>
            Best in 1976 ·{" "}
            <a href="https://commons.wikimedia.org/wiki/File:George_Best_(1976).jpg">Hans Peters / Anefo, CC0</a>
          </figcaption>
        </figure>
        <div className="annual-copy">
          <h1>George Best</h1>
          <p className="annual-totals">
            {fmtNum(apps)} appearances <span>·</span>{" "}
            <Link href="/matches?scorer=george-best">{fmtNum(goals)} goals</Link>
          </p>
          <p>
            Best made his debut in September 1963 against West Bromwich Albion. Less than five years later he put United
            ahead in extra time against <Link href={matchHref(wembleyFinal)}>Benfica at Wembley</Link>.
          </p>
          {peak && (
            <p>
              It was his last goal of <Link href={seasonHref(season)}>1967–68</Link>. He finished with {peak.goals} in{" "}
              {peak.apps} games, his best return in a United shirt.
            </p>
          )}
        </div>
        <aside className="annual-dates">
          <h2>Four matches</h2>
          {landmarks.map(
            ({ label, match }) =>
              match && (
                <Link key={match.id} href={matchHref(match.id)}>
                  <small>{label}</small>
                  {match.opponent_name} <time dateTime={match.date}>{fmtDate(match.date)}</time>
                </Link>
              ),
          )}
        </aside>
      </div>
      <div className="annual-note">
        <span>
          <Link href="/matches?player=george-best">{fmtNum(recordedApps)} appearances in recorded line-ups</Link> ·{" "}
          {fmtNum(apps)} in the career record
          {rank && ` · No. ${rank} for United goals`}
        </span>
        <Link href={correction}>Suggest a correction</Link>
      </div>
    </header>
  );
}

export function BusbyReview() {
  return (
    <>
      <h1>
        Champions of Europe, <span className="whitespace-nowrap">runners-up</span> at home
      </h1>
      <figure>
        <img src="/media/managers/matt-busby.webp" alt="Matt Busby" width="140" height="140" />
        <figcaption>
          <Link href="/manager/matt-busby">Matt Busby</Link>
          <br />
          <a href="https://commons.wikimedia.org/wiki/File:Matt_Busby_cropped.jpg">
            Kurt Nielsen / Scanpix · Public domain
          </a>
        </figcaption>
      </figure>
      <p>
        Two points separated Matt Busby’s men from Manchester City in the First Division. Four days after United’s last
        league game, a 3–3 draw in Madrid sent them to Wembley.
      </p>
      <p>
        There, <Link href={playerHref("george-best")}>George Best</Link> put United ahead in extra time.{" "}
        <Link href={matchHref(wembleyFinal)}>Victory over Benfica</Link> gave the club its first European Cup.
      </p>
    </>
  );
}
