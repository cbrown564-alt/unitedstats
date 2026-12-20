import type { ReactNode } from "react";
import { AnnualPortrait } from "./AnnualPortrait";

export function ArchiveIndex({
  title,
  count,
  portrait,
  children,
  heading,
  entries,
}: {
  title: string;
  count: string;
  portrait: { kind: "manager" | "player"; id: string; name: string };
  children: ReactNode;
  heading: string;
  entries: { name: string; href: string; value: string }[];
}) {
  return (
    <header className="register-intro">
      <div className="register-story">
        <AnnualPortrait {...portrait} />
        <div className="paper-label">{count}</div>
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
      <aside>
        <h2>{heading}</h2>
        <ol>
          {entries.map(({ href, name, value }) => (
            <li key={href}>
              <a href={href}>
                {name}
                <strong>{value}</strong>
              </a>
            </li>
          ))}
        </ol>
      </aside>
    </header>
  );
}
