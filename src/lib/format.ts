const p2 = (n: number) => String(n).padStart(2, "0");

export const money = (n: number) =>
  (Math.round(n) || 0).toLocaleString("vi-VN") + " ₫";

/** Rút gọn số tiền: 1.500.000 -> "1,5tr" */
export const compact = (n: number) => {
  const f = (v: number) => String(Math.round(v * 10) / 10).replace(".", ",");
  if (n >= 1e9) return f(n / 1e9) + "tỷ";
  if (n >= 1e6) return f(n / 1e6) + "tr";
  if (n >= 1e3) return f(n / 1e3) + "k";
  return String(Math.round(n));
};

export const fmtDate = (iso: string) => {
  const d = new Date(iso);
  return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`;
};
export const fmtTime = (iso: string) => {
  const d = new Date(iso);
  return `${p2(d.getHours())}:${p2(d.getMinutes())}`;
};
export const fmtDT = (iso: string) => `${fmtDate(iso)} ${fmtTime(iso)}`;

/** ISO -> giá trị cho <input type=date> và <input type=time> (giờ địa phương) */
export const toInputs = (iso: string) => {
  const d = new Date(iso);
  return {
    date: `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`,
    time: `${p2(d.getHours())}:${p2(d.getMinutes())}`,
  };
};
export const nowInputs = () => toInputs(new Date().toISOString());

export const fromInputs = (date: string, time: string) =>
  new Date(`${date}T${time || "00:00"}`).toISOString();

export const parseMoney = (s: string) => parseInt(s.replace(/\D/g, ""), 10) || 0;
export const moneyInput = (n: number) => (n ? n.toLocaleString("vi-VN") : "");
