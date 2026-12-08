"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "./supabase";
import { buildLedger, type Debtor, type Ledger, type Payment, type Session } from "./ledger";

type SessionInput = {
  id?: string;
  occurred_at: string;
  title: string;
  note: string;
  items: { debtor_id: string; amount: number }[];
};
type PaymentInput = { debtor_id: string; paid_at: string; amount: number; note: string };

type Ctx = {
  loading: boolean;
  error: string;
  debtors: Debtor[];
  sessions: Session[];
  payments: Payment[];
  rate: number;
  ledgerOf: (debtorId: string) => Ledger;
  reload: () => Promise<void>;
  addDebtor: (name: string) => Promise<void>;
  renameDebtor: (id: string, name: string) => Promise<void>;
  deleteDebtor: (id: string) => Promise<void>;
  saveSession: (s: SessionInput) => Promise<void>;
  deleteSession: (id: string) => Promise<void>;
  addPayment: (p: PaymentInput) => Promise<void>;
  deletePayment: (id: string) => Promise<void>;
  setRate: (r: number) => Promise<void>;
  importOld: (d: OldData) => Promise<void>;
};

export type OldData = {
  people: { id: string; name: string }[];
  sessions: {
    date: string;
    time?: string;
    title: string;
    note?: string;
    items: { pid: string; amount: number }[];
  }[];
  payments: { pid: string; date: string; time?: string; amount: number; note?: string }[];
  rate?: number;
};

const DataCtx = createContext<Ctx | null>(null);

export function useData() {
  const c = useContext(DataCtx);
  if (!c) throw new Error("useData ngoài DataProvider");
  return c;
}

function check(r: { error: { message: string } | null }) {
  if (r.error) throw new Error(r.error.message);
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [debtors, setDebtors] = useState<Debtor[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [rate, setRateState] = useState(4.5);

  const reload = useCallback(async () => {
    try {
      const [d, s, p, st] = await Promise.all([
        supabase.from("debtors").select("*").order("name"),
        supabase
          .from("sessions")
          .select("id,occurred_at,title,note,session_items(debtor_id,amount)")
          .order("occurred_at", { ascending: false }),
        supabase.from("payments").select("*").order("paid_at", { ascending: false }),
        supabase.from("settings").select("interest_rate").maybeSingle(),
      ]);
      check(d);
      check(s);
      check(p);
      check(st);
      setDebtors((d.data ?? []) as Debtor[]);
      setSessions(
        (s.data ?? []).map((x) => ({
          id: x.id,
          occurred_at: x.occurred_at,
          title: x.title,
          note: x.note,
          items: (x.session_items ?? []) as { debtor_id: string; amount: number }[],
        })),
      );
      setPayments((p.data ?? []) as Payment[]);
      if (st.data) setRateState(Number(st.data.interest_rate));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  const act = useCallback(
    <A extends unknown[]>(fn: (...a: A) => Promise<void>) =>
      async (...a: A) => {
        await fn(...a);
        await reload();
      },
    [reload],
  );

  const value = useMemo<Ctx>(
    () => ({
      loading,
      error,
      debtors,
      sessions,
      payments,
      rate,
      reload,
      ledgerOf: (id) => buildLedger(id, sessions, payments, rate),

      addDebtor: act(async (name: string) => {
        check(await supabase.from("debtors").insert({ name }));
      }),
      renameDebtor: act(async (id: string, name: string) => {
        check(await supabase.from("debtors").update({ name }).eq("id", id));
      }),
      deleteDebtor: act(async (id: string) => {
        check(await supabase.from("debtors").delete().eq("id", id));
      }),

      saveSession: act(async (s: SessionInput) => {
        let id = s.id;
        const base = { occurred_at: s.occurred_at, title: s.title, note: s.note || null };
        if (id) {
          check(await supabase.from("sessions").update(base).eq("id", id));
          check(await supabase.from("session_items").delete().eq("session_id", id));
        } else {
          const r = await supabase.from("sessions").insert(base).select("id").single();
          check(r);
          id = r.data!.id as string;
        }
        check(
          await supabase
            .from("session_items")
            .insert(s.items.map((i) => ({ session_id: id, ...i }))),
        );
      }),
      deleteSession: act(async (id: string) => {
        check(await supabase.from("sessions").delete().eq("id", id));
      }),

      addPayment: act(async (p: PaymentInput) => {
        check(await supabase.from("payments").insert({ ...p, note: p.note || null }));
      }),
      deletePayment: act(async (id: string) => {
        check(await supabase.from("payments").delete().eq("id", id));
      }),

      setRate: act(async (r: number) => {
        const u = await supabase.auth.getUser();
        const uid = u.data.user?.id;
        if (!uid) throw new Error("Chưa đăng nhập");
        check(await supabase.from("settings").upsert({ user_id: uid, interest_rate: r }));
      }),

      importOld: act(async (d: OldData) => {
        const map = new Map<string, string>();
        for (const p of d.people) {
          const r = await supabase.from("debtors").insert({ name: p.name }).select("id").single();
          check(r);
          map.set(p.id, r.data!.id as string);
        }
        const at = (date: string, time?: string) =>
          new Date(`${date}T${time || "00:00"}`).toISOString();
        for (const s of d.sessions) {
          const items = s.items
            .filter((i) => map.has(i.pid) && i.amount > 0)
            .map((i) => ({ debtor_id: map.get(i.pid)!, amount: i.amount }));
          if (!items.length) continue;
          const r = await supabase
            .from("sessions")
            .insert({ occurred_at: at(s.date, s.time), title: s.title, note: s.note || null })
            .select("id")
            .single();
          check(r);
          check(
            await supabase
              .from("session_items")
              .insert(items.map((i) => ({ session_id: r.data!.id, ...i }))),
          );
        }
        const pays = d.payments
          .filter((p) => map.has(p.pid) && p.amount > 0)
          .map((p) => ({
            debtor_id: map.get(p.pid)!,
            paid_at: at(p.date, p.time),
            amount: p.amount,
            note: p.note || null,
          }));
        if (pays.length) check(await supabase.from("payments").insert(pays));
      }),
    }),
    [loading, error, debtors, sessions, payments, rate, reload, act],
  );

  return <DataCtx.Provider value={value}>{children}</DataCtx.Provider>;
}
