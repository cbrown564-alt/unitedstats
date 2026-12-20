import { PlayersDirectory } from "@/components/PlayersDirectory";
import { playersIndex, type PlayerTotals } from "@/lib/queries";
import { PlayersLeaders, type LeaderboardItem } from "@/components/PlayersLeaders";
import { ArchiveIndex } from "@/components/ArchiveIndex";
import { matchHref } from "@/lib/publishedHref";
import { fmtNum, playerCareerSpan } from "@/lib/format";
import { listSeo, seoMetadata } from "@/lib/seo";

export const metadata = seoMetadata(listSeo.players.title, listSeo.players.description);

export default function PlayersPage() {
  const allPlayers = playersIndex().filter((p) => p.player_id !== "own-goal");
  const portrait = (p: PlayerTotals) => p.player_thumb_url ?? p.player_image_url;
  const toItem = (p: PlayerTotals, figure: string, sub: string): LeaderboardItem => ({
    id: p.player_id,
    name: p.name,
    src: portrait(p),
    figure,
    sub,
  });
  const PROLIFIC_MIN = 150;
  const topGoals = [...allPlayers]
    .sort((a, b) => b.goals - a.goals)
    .slice(0, 6)
    .map((p) => toItem(p, fmtNum(p.goals), playerCareerSpan(p) ?? ""));
  const topAppsBoard = [...allPlayers]
    .sort((a, b) => (b.apps || 0) - (a.apps || 0))
    .slice(0, 6)
    .map((p) => toItem(p, fmtNum(p.apps || 0), playerCareerSpan(p) ?? ""));
  const prolific = [...allPlayers]
    .filter((p) => (p.apps || 0) >= PROLIFIC_MIN && p.goals > 0)
    .sort((a, b) => b.goals / (b.apps || 1) - a.goals / (a.apps || 1))
    .slice(0, 6)
    .map((p) => toItem(p, (p.goals / (p.apps || 1)).toFixed(2), `${fmtNum(p.goals)} in ${fmtNum(p.apps || 0)}`));

  return (
    <div className="register">
      <ArchiveIndex
        title="Players"
        count={`The register · ${fmtNum(allPlayers.length)} players`}
        portrait={{ kind: "player", id: "george-best", name: "George Best" }}
        heading="Most appearances"
        entries={topAppsBoard.slice(0, 4).map((p) => ({ name: p.name, href: `/player/${p.id}`, value: p.figure }))}
      >
        <a href="/player/george-best">George Best</a> made his debut against{" "}
        <a href={matchHref("1963-09-14-west-bromwich-albion-h")}>West Bromwich Albion</a> in 1963. Nearly five years
        later, he put United ahead in extra time in the{" "}
        <a href={matchHref("1968-05-29-benfica-n")}>European Cup final</a>.
      </ArchiveIndex>
      <PlayersDirectory allPlayers={allPlayers} />
      <details className="paper-disclosure">
        <summary>Club records</summary>
        <PlayersLeaders topGoals={topGoals} topApps={topAppsBoard} prolific={prolific} />
      </details>
    </div>
  );
}
