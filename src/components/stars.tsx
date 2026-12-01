import { Star } from "lucide-react";

export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  const rounded = Math.round(value);
  return (
    <span
      className="inline-flex gap-0.5 text-larch"
      role="img"
      aria-label={`${value.toLocaleString("hu-HU")} / 5 csillag`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          aria-hidden
          width={size}
          height={size}
          fill={i <= rounded ? "currentColor" : "none"}
          strokeWidth={1.6}
        />
      ))}
    </span>
  );
}

export function RatingSummary({
  avg,
  count,
}: {
  avg: number | null;
  count: number;
}) {
  if (!count || avg == null) {
    return <span className="text-stone">Még nincs értékelés</span>;
  }
  return (
    <span className="inline-flex items-center gap-2">
      <Stars value={avg} />
      <span className="font-semibold">{avg.toLocaleString("hu-HU")}</span>
      <span className="text-stone">({count} értékelés)</span>
    </span>
  );
}
