import { notebookFeature } from "@/lib/notebookFeatures";
import Link from "next/link";
import { notebook } from "@/lib/notebook";
import { fmtDate } from "@/lib/format";
import { matchHref } from "@/lib/publishedHref";
import { recordSeoMetadata } from "@/lib/seo";

export const metadata = recordSeoMetadata("/notebook", "The United notebook", "Ten questions for the Manchester United archive, with the scores, methods and match sheets behind each finding.");

export default function Notebook() {
  const sections = notebook().filter(r => r.games.length);
  return <article className="mx-auto max-w-4xl space-y-10">
    <header className="space-y-4">
      <Link href="/stories" className="text-sm text-devil-bright hover:underline">← Stories</Link>
      <h1 className="display text-4xl sm:text-6xl">The United notebook</h1>
      <p className="max-w-xl text-lg text-ink-dim">Who equalised before the famous winner? Who scored on their way out? Pick a question and follow the match sheets.</p>
      <p className="max-w-xl text-sm text-ink-dim">These lists update with the archive. Missing lineups and goal details can change the order. Each game appears once per list, with one example shown when players tie. <Link className="underline" href="/data">Check coverage</Link></p>
    </header>
    <nav aria-label="Notebook chapters" className="grid gap-x-8 sm:grid-cols-2">
      {sections.map((r, i) => <a key={r.slug} href={"#" + r.slug} className="flex gap-4 border-t border-line py-3 hover:text-gold">
        <span className="stat-num text-gold">{String(i+1).padStart(2,"0")}</span>{r.title}
      </a>)}
    </nav>
    {sections.map(r => {
      const {game:first, copy} = notebookFeature(r.slug, r.games);
      return <section id={r.slug} key={r.slug} className="scroll-mt-24 space-y-4 border-t border-line pt-8">
        <h2 className="display text-2xl sm:text-4xl">{r.title}</h2>
        <p className="text-lg">{r.question}</p>
        {copy && <p className="paper-prose text-ink-dim">{copy}</p>}
        <Link href={matchHref(first.id)} className="focus-ring block space-y-2 rounded-xl border-l-2 border-devil bg-panel p-5 hover:bg-panel-2 sm:p-7" data-analytics-event="related_content_click">
          <time dateTime={first.date} className="block text-gold">{fmtDate(first.date)}</time>
          <span className="display block text-2xl">{first.detail}</span>
          <span className="block text-ink-dim">United <b className="stat-num whitespace-nowrap text-ink">{first.gf}–{first.ga}</b> {first.opponent_name} →</span>
        </Link>
        <p className="text-sm text-ink-dim">{r.method} Featured examples can sit outside the top rank. Equal ranks show the most recent fixture first.</p>
        <details>
          <summary className="cursor-pointer py-3 text-devil-bright">Inspect the evidence · {r.games.length} {r.games.length === 1 ? "game" : "games"}</summary>
          <ol className="max-h-96 overflow-auto">
            {r.games.map(g => <li className="border-t border-line py-3 text-sm" key={g.id}>
              <Link href={matchHref(g.id)} className="block hover:underline">
                <time dateTime={g.date}>{fmtDate(g.date)}</time> · United {g.gf}–{g.ga} {g.opponent_name}
                <span className="block text-ink-dim">{g.detail}</span>
              </Link>
              {g.previous && <Link className="inline-block py-2 text-gold underline" href={matchHref(g.previous)}>Earlier match in this pair</Link>}
            </li>)}
          </ol>
        </details>
        <a className="inline-block text-sm text-ink-dim underline" href={"#" + r.slug}>Link to this question</a>
      </section>;
    })}
  </article>;
}
