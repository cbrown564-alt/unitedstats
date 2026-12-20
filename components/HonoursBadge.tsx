export function HonoursBadge({ count }: { count: number }) {
  return (
    <span>
      {count} {count === 1 ? "honour" : "honours"}
    </span>
  );
}
