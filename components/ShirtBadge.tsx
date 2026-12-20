/** A two-colour team-sheet illustration. Unnumbered shirts stay blank. */
export function ShirtBadge({
  number,
  goalkeeper = false,
  muted = false,
}: {
  number: number | null | undefined;
  goalkeeper?: boolean;
  muted?: boolean;
}) {
  const paper = "var(--color-pitch)";
  const ink = muted ? "var(--color-ink-dim)" : "var(--color-ink)";
  const fill = muted ? paper : goalkeeper ? ink : "var(--color-devil-bright)";
  const trim = muted ? ink : paper;
  const label = number == null ? "Shirt number not recorded" : `Shirt number ${number}`;
  return (
    <svg className="team-shirt" viewBox="0 0 60 54" role="img" aria-label={label} width="46" height="42">
      <path
        d="M22 3Q30 7 38 3L49 7 59 21 48 28 45 23V51H15V23L12 28 1 21 11 7Z"
        fill={fill}
        stroke={ink}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M3.5 18L14 24.5M56.5 18L46 24.5M22 4Q30 17 38 4" fill="none" stroke={trim} strokeWidth="2.3" />
      <path d="M11 8L15 21M49 8L45 21M16 48H44" stroke={trim} fill="none" strokeWidth="1" />
      {number != null && (
        <text
          x="30"
          y={number < 10 ? 41 : 39}
          fill={trim}
          textAnchor="middle"
          fontFamily="Times New Roman, serif"
          fontSize={number < 10 ? 33 : 27}
          fontWeight="bold"
        >
          {number}
        </text>
      )}
    </svg>
  );
}
