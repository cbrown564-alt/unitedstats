import type { Metadata } from "@/src/rt/metadata";
import { featuredLaunchQuestion } from "@/lib/questions";
import Link from "next/link";
import { JOURNEY_CHAPTERS } from "@/lib/journey";
import { HomeThreadFilm } from "@/components/HomeThreadFilm";
import { seoMetadata } from "@/lib/seo";

export const metadata: Metadata = seoMetadata(
  "Red Thread stories — Manchester United history",
  "Short, evidence-led stories from Manchester United's record: people, place, and the moments history rhymes.",
  { alternates: { canonical: "/stories" } },
);

export default function StoriesPage() {
  const question = featuredLaunchQuestion();
  return (
    <>
      <h1 className="paper-section-title">Stories</h1>
      <div className="paper-features mt-6">
        <Link href="/explore#questions">Questions →</Link>
        <Link href="/compare">Comparisons →</Link>
        <Link href="/notebook">The United notebook →</Link>
      </div>
      <div className="paper-columns">
        <section aria-label="Features">
          {JOURNEY_CHAPTERS.map((chapter) => (
            <Link
              key={chapter.slug}
              id={`story-${chapter.number}`}
              href={chapter.href}
              data-analytics-event="related_content_click"
              className="paper-story"
            >
              <span className="paper-label">
                {chapter.number} · {chapter.kicker}
              </span>
              <h2>{chapter.shelfTitle ?? chapter.title} →</h2>
              <p>{chapter.prompt}</p>
            </Link>
          ))}
        </section>
        <section>
          <div className="paper-heading">
            <h2>Best and Ronaldo</h2>
          </div>
          <HomeThreadFilm />
          <Link className="paper-story" href="/stories/two-no-7s">
            <p>
              Two No. 7s, forty years apart. Follow their highest-scoring
              seasons →
            </p>
          </Link>
          <Link className="paper-story" href={`/questions/${question.slug}`}>
            <span className="paper-label">Question of the day</span>
            <h2>{question.question} →</h2>
          </Link>
          <Link className="paper-story" href="/your-united">
            <h2>Your United →</h2>
            <p>Choose two first seasons and see how many matches you share.</p>
          </Link>
        </section>
      </div>
    </>
  );
}
