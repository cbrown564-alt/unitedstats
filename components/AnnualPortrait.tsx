import { getDb } from "@/lib/db";

export function AnnualPortrait({ kind, id, name }: { kind: "player" | "manager"; id: string; name: string }) {
  const photo = getDb()
    .prepare(
      kind === "player"
        ? "SELECT local_path, page_url, artist, license FROM player_media WHERE player_id = ?"
        : "SELECT local_path, page_url, artist, license FROM manager_media WHERE manager_id = ?",
    )
    .get(id) as
    | { local_path: string | null; page_url: string | null; artist: string | null; license: string | null }
    | undefined;
  if (!photo?.local_path || !photo.page_url || !photo.license) return null;
  const credit = photo.artist?.split(" Alternative names ")[0];
  return (
    <figure>
      <img src={photo.local_path} alt={name} width="240" height="240" />
      <figcaption>
        {name} ·{" "}
        <a href={photo.page_url}>
          {credit || "Wikimedia Commons"} · {photo.license}
        </a>{" "}
        (cropped, monochrome)
      </figcaption>
    </figure>
  );
}
