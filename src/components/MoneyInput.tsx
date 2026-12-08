"use client";

import { moneyInput, parseMoney } from "@/lib/format";

export default function MoneyInput({
  value,
  onChange,
  className = "input",
  placeholder = "0",
}: {
  value: number;
  onChange: (n: number) => void;
  className?: string;
  placeholder?: string;
}) {
  return (
    <input
      className={className}
      inputMode="numeric"
      placeholder={placeholder}
      value={moneyInput(value)}
      onChange={(e) => onChange(parseMoney(e.target.value))}
    />
  );
}
