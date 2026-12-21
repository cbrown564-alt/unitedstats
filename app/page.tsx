import type { Metadata } from "@/src/rt/metadata";
import { allTimeRecord, recentMatches, seasonMatches, playerById, matchById } from "@/lib/queries";
import { opponentNames } from "@/lib/clubNames";
import { fmtDate, fmtNum, homeAwayLabel, playerCareerSpan, scoreNote, clubName } from "@/lib/format";
import { matchHref } from "@/lib/publishedHref";
import { greatNights } from "@/lib/greatNights";
import { FixtureLedger } from "@/components/FixtureLedger";

const HOME_DESCRIPTION =
  "Evidence-backed Manchester United history: competitive results, lineups and recorded goals — from Newton Heath to today.";

export const metadata: Metadata = {
  title: { absolute: "Red Thread — every Manchester United match since 1886" },
  description: HOME_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: "Red Thread — every Manchester United match since 1886",
    description: HOME_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Red Thread — every Manchester United match since 1886",
    description: HOME_DESCRIPTION,
  },
};

const profiles = ["george-best", "bobby-charlton", "peter-schmeichel", "wayne-rooney", "ryan-giggs"];
const leadId = "1968-05-29-benfica-n";

export default function Home() {
  const final = matchById(leadId)!;
  const { nights, seed } = greatNights();
  const others = [...nights.slice(seed), ...nights.slice(0, seed)].filter((n) => n.id !== leadId);
  const lead = matchHref(final.id);
  const europeanCup = seasonMatches(final.season).filter((m) => m.competition_id === final.competition_id);
  const campaign = `/matches?season=${final.season}&competition=${final.competition_id}&sort=date-asc`;
  const recent = recentMatches(5);
  return (
    <>
      <article className="front-lead">
        <div className="front-copy">
          <div className="paper-label">
            <time dateTime={final.date}>{fmtDate(final.date)}</time> · European Cup final
          </div>
          <h1>
            <a href={lead}>Seven minutes that won Europe</a>
          </h1>
          <div className="front-score">
            <a href={lead}>
              United{" "}
              <strong>
                {final.gf}–{final.ga}
              </strong>{" "}
              Benfica
            </a>
            <small>Wembley · After extra time</small>
          </div>
          <p>
            At ninety minutes it was 1–1. <a href="/player/george-best">George Best</a> put United ahead in the 92nd
            minute. <a href="/player/brian-kidd">Brian Kidd</a> scored a minute later. By the 99th,{" "}
            <a href="/player/bobby-charlton">Bobby Charlton</a> had his second.
          </p>
          <a className="front-more" data-analytics-event="related_content_click" href={lead}>
            Read the match report →
          </a>
        </div>
        <figure>
          <img
            src="/media/journey/george-best.webp"
            alt="George Best"
            width="1024"
            height="1024"
            fetchPriority="high"
          />
          <figcaption>
            <a href="/player/george-best">George Best</a> in 1976 ·{" "}
            <a href="https://commons.wikimedia.org/wiki/File:George_Best_(1976).jpg">Hans Peters for Anefo · CC0</a>{" "}
            (cropped)
          </figcaption>
        </figure>
        <aside className="front-road">
          <a href="/seasons/1967-68" className="paper-label">
            <span className="archive-date">1967–68</span> · Season review →
          </a>
          <h2>The road to Wembley</h2>
          <ol>
            {europeanCup.map((m) => (
              <li key={m.id}>
                <a
                  href={matchHref(m.id)}
                  aria-label={`${fmtDate(m.date)}, ${m.opponent_name}, ${homeAwayLabel(m.venue)}, ${m.gf}–${m.ga}`}
                >
                  <time dateTime={m.date}>{fmtDate(m.date).slice(0, -5)}</time>
                  <span>{opponentNames(m.opponent_id, m.opponent_name).short}</span>
                  <small>{m.venue}</small>
                  <strong className={m.result === "L" ? "text-loss" : m.result === "D" ? "text-draw" : "text-win"}>
                    {m.gf}–{m.ga}
                  </strong>
                </a>
              </li>
            ))}
          </ol>
          <p>United’s score first · Final after extra time</p>
          <a className="front-more" href={campaign}>
            Follow the run in The Form Book →
          </a>
        </aside>
      </article>
      <div className="front-archive">
        <div>
          <h2>From the archive</h2>
          <a href="/surprise" className="front-more">
            Another match ↗
          </a>
        </div>
        {others.slice(0, 2).map((n) => {
          const m = matchById(n.id);
          return (
            m && (
              <a className="paper-teaser" key={n.id} href={matchHref(n.id)}>
                <span className="paper-label">
                  <time dateTime={m.date}>{fmtDate(m.date)}</time> · {m.competition_name}
                </span>
                <h3>{n.line || n.meta}</h3>
                <span>
                  {clubName(m.date)} {m.gf}–{m.ga} {m.opponent_name} {scoreNote([m.pen_gf, m.pen_ga], !!m.aet)} →
                </span>
              </a>
            )
          );
        })}
      </div>
      <div className="paper-columns front-registers">
        <section>
          <div className="paper-heading">
            <h2>Latest results</h2>
            <a href="/matches">All {fmtNum(allTimeRecord().p)} matches →</a>
          </div>
          <FixtureLedger rows={recent} hrefForMatch={matchHref} compact />
        </section>
        <section>
          <div className="paper-heading">
            <h2>Players</h2>
            <a href="/players">Full register →</a>
          </div>
          <div className="front-player paper-label">
            <span>Player</span>
            <span>Apps</span>
            <span>Goals</span>
          </div>
          {profiles.map((id) => {
            const p = playerById(id);
            return (
              p && (
                <a className="front-player" key={id} href={`/player/${id}`}>
                  <span>
                    <b>{p.name}</b>
                    <small>{playerCareerSpan(p)}</small>
                  </span>
                  <span>{fmtNum(p.apps)}</span>
                  <span>{fmtNum(p.goals)}</span>
                </a>
              )
            );
          })}
        </section>
      </div>
      <div className="paper-features">
        <a href="/on-this-day">On this day →</a>
        <a href="/stories/two-no-7s">Best and Ronaldo, forty years apart →</a>
        <a href="/your-united">Which season made you a Red? →</a>
      </div>
    </>
  );
}
