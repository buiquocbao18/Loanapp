export type Debtor = {
  id: string;
  name: string;
  phone: string | null;
  note: string | null;
};
export type SessionItem = { debtor_id: string; amount: number };
export type Session = {
  id: string;
  occurred_at: string;
  title: string;
  note: string | null;
  items: SessionItem[];
};
export type Payment = {
  id: string;
  debtor_id: string;
  paid_at: string;
  amount: number;
  note: string | null;
};

export type Debt = {
  sid: string;
  at: string;
  title: string;
  note: string | null;
  amount: number;
  paid: number;
  left: number;
  pays: { ms: number; amt: number }[];
  interest: number; // lãi tham khảo, KHÔNG cộng vào tổng
  days: number;
};
export type LedgerEvent = {
  t: "d" | "p";
  at: string;
  ms: number;
  v: number;
  title: string;
  run: number;
};
export type Ledger = {
  debts: Debt[];
  pays: Payment[];
  events: LedgerEvent[];
  totalDebt: number;
  paidTotal: number;
  balance: number;
  interest: number;
  last: string | null;
};

const dayStart = (ms: number) => {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
const dayDiff = (a: number, b: number) =>
  Math.max(0, Math.round((dayStart(b) - dayStart(a)) / 864e5));

/**
 * Sổ nợ của một người.
 * - Tiền trả được trừ vào các buổi cũ nhất trước (tiền trả dư giữ lại để trừ buổi sau).
 * - Lãi đơn theo ngày: ratePct / 100 / 365 mỗi ngày trên số gốc còn nợ.
 */
export function buildLedger(
  debtorId: string,
  sessions: Session[],
  payments: Payment[],
  ratePct: number,
  now: number = Date.now(),
): Ledger {
  const debts: Debt[] = sessions
    .map((s) => ({
      s,
      amt: s.items
        .filter((i) => i.debtor_id === debtorId)
        .reduce((a, i) => a + i.amount, 0),
    }))
    .filter((x) => x.amt > 0)
    .map(({ s, amt }) => ({
      sid: s.id,
      at: s.occurred_at,
      title: s.title,
      note: s.note,
      amount: amt,
      paid: 0,
      left: amt,
      pays: [],
      interest: 0,
      days: 0,
    }));

  debts.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));

  const pays = payments
    .filter((p) => p.debtor_id === debtorId)
    .sort((a, b) => Date.parse(a.paid_at) - Date.parse(b.paid_at));

  const events: LedgerEvent[] = [
    ...debts.map((d) => ({
      t: "d" as const,
      at: d.at,
      ms: Date.parse(d.at),
      v: d.amount,
      title: d.title,
      run: 0,
    })),
    ...pays.map((p) => ({
      t: "p" as const,
      at: p.paid_at,
      ms: Date.parse(p.paid_at),
      v: p.amount,
      title: p.note || "Trả tiền",
      run: 0,
    })),
  ].sort((a, b) => a.ms - b.ms || (a.t === "d" ? -1 : 1));

  const open: Debt[] = [];
  let credit = 0;
  let run = 0;
  const alloc = (amount: number, ms: number) => {
    for (const d of open) {
      if (amount <= 0) break;
      const x = Math.min(amount, d.amount - d.paid);
      if (x > 0) {
        d.paid += x;
        d.pays.push({ ms, amt: x });
        amount -= x;
      }
    }
    return amount;
  };

  let di = 0;
  for (const e of events) {
    if (e.t === "d") {
      const d = debts[di++];
      open.push(d);
      run += e.v;
      if (credit > 0) credit = alloc(credit, e.ms);
    } else {
      run -= e.v;
      credit = alloc(e.v, e.ms);
    }
    e.run = run;
  }

  const r = ratePct / 100 / 365;
  for (const d of debts) {
    d.left = d.amount - d.paid;
    let bal = d.amount;
    let last = Date.parse(d.at);
    let lai = 0;
    for (const p of d.pays) {
      lai += bal * r * dayDiff(last, p.ms);
      bal -= p.amt;
      last = p.ms;
    }
    if (bal > 0) lai += bal * r * dayDiff(last, now);
    d.interest = lai;
    d.days = dayDiff(Date.parse(d.at), now);
  }

  const totalDebt = debts.reduce((a, d) => a + d.amount, 0);
  const paidTotal = pays.reduce((a, p) => a + p.amount, 0);
  return {
    debts,
    pays,
    events,
    totalDebt,
    paidTotal,
    balance: totalDebt - paidTotal,
    interest: debts.reduce((a, d) => a + d.interest, 0),
    last: pays.length ? pays[pays.length - 1].paid_at : null,
  };
}
