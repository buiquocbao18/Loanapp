const COLORS = [
  ["#6366f1", "#8b5cf6"],
  ["#ec4899", "#f43f5e"],
  ["#0ea5e9", "#6366f1"],
  ["#10b981", "#0d9488"],
  ["#f59e0b", "#ef4444"],
  ["#8b5cf6", "#d946ef"],
];

export default function Avatar({ name, large = false }: { name: string; large?: boolean }) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.codePointAt(0)!) >>> 0;
  const [a, b] = COLORS[h % COLORS.length];
  const initial = [...name.trim()][0] ?? "?";
  return (
    <span className={`avatar ${large ? "lg" : ""}`} style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}>
      {initial}
    </span>
  );
}
