import Link from "next/link";
import { recordStories, type RecordStory } from "@/lib/recordStories";

export function RecordNext({
  kind,
  id,
  season,
  links,
}: {
  links?: RecordStory[];
  kind: "match" | "player" | "opponent";
  id: string;
  season?: string;
}) {
  const stories = links ?? recordStories(kind, id, season);
  if (!stories.length) return null;
  return (
    <section aria-label="Continue through United history" className="paper-reading">
      <h2 className="paper-label text-devil-bright">Further reading</h2>
      <div>
        {stories.map((story) => (
          <Link key={story.href} href={story.href} data-analytics-event="related_content_click" className="focus-ring">
            <h3 className="font-display text-xl font-bold">{story.title} →</h3>
            <p className="mt-2 text-sm text-ink-dim">{story.reason}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
