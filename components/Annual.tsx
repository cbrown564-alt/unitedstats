import { ShareCite } from "@/components/ShareCite";
import type { ReactNode } from "react";

export function EditionLine({ children, path, title }: { children: ReactNode; path: string; title: string }) {
  return (
    <div className="annual-line">
      <div className="paper-label">{children}</div>
      <ShareCite path={path} title={title} />
    </div>
  );
}
