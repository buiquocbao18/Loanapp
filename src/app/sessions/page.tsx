"use client";

import { useState } from "react";
import MoneyInput from "@/components/MoneyInput";
import { useData } from "@/lib/data";
import { fmtDT, fromInputs, money, nowInputs, toInputs } from "@/lib/format";

type Form = {
  id?: string;
  date: string;
  time: string;
  title: string;
  total: number;
  note: string;
  pick: Record<string, number>;
};
const blank = (): Form => ({ ...nowInputs(), title: "", total: 0, note: "", pick: {} });

export default function Sessions() {
  const { loading, debtors, sessions, ledgerOf, saveSession, deleteSession } = useData();
  const [f, setF] = useState<Form>(blank);
  const [busy, setBusy] = useState(false);

  if (loading) return <div className="empty">Đang tải…</div>;
  if (!debtors.length) return <div className="card empty">Hãy thêm bạn bè trước (tab <b>Bạn bè</b>).</div>;

  const ids = Object.keys(f.pick);
  const sum = ids.reduce((a, k) => a + f.pick[k], 0);
  const set = (p: Partial<Form>) => setF((x) => ({ ...x, ...p }));

  const toggle = (id: string) =>
    setF((x) => {
      const pick = { ...x.pick };
      if (id in pick) delete pick[id]; else pick[id] = 0;
      return { ...x, pick };
    });

  function splitEq() {
    if (!ids.length) return alert("Hãy chọn người tham gia trước.");
    if (!f.total) return alert("Hãy nhập tổng tiền.");
    const base = Math.floor(f.total / ids.length);
    let rest = f.total - base * ids.length;
    const pick: Record<string, number> = {};
    for (const id of ids) pick[id] = base + (rest-- > 0 ? 1 : 0);
    set({ pick });
  }

  async function save() {
    const items = ids.filter((k) => f.pick[k] > 0).map((k) => ({ debtor_id: k, amount: f.pick[k] }));
    if (!f.title.trim()) return alert("Nhập tên buổi.");
    if (!f.date) return alert("Chọn ngày.");
    if (!items.length) return alert("Chọn người tham gia và nhập số tiền (hoặc bấm “Chia đều”).");
    setBusy(true);
    try {
      await saveSession({ id: f.id, occurred_at: fromInputs(f.date, f.time), title: f.title.trim(), note: f.note.trim(), items });
      setF(blank());
    } catch (e) {
      alert(e instanceof Error ? e.message : String(e));
    }
    setBusy(false);
  }

  function edit(id: string) {
    const s = sessions.find((x) => x.id === id)!;
    setF({
      id, ...toInputs(s.occurred_at), title: s.title, note: s.note ?? "",
      total: s.items.reduce((a, i) => a + i.amount, 0),
      pick: Object.fromEntries(s.items.map((i) => [i.debtor_id, i.amount])),
    });
    window.scrollTo(0, 0);
  }

  const nameOf = (id: string) => debtors.find((d) => d.id === id)?.name ?? "(đã xóa)";

  return (
    <>
      <div className="card">
        <h2>{f.id ? "✏️ Sửa buổi" : "➕ Thêm buổi mới"}</h2>
        <div className="row">
          <label>Ngày<input className="input" type="date" value={f.date} onChange={(e) => set({ date: e.target.value })} /></label>
          <label>Giờ<input className="input" type="time" value={f.time} onChange={(e) => set({ time: e.target.value })} /></label>
          <label style={{ flex: 1, minWidth: 160 }}>Tên buổi (ăn tối, cafe, xem phim…)
            <input className="input" value={f.title} onChange={(e) => set({ title: e.target.value })} placeholder="VD: Ăn lẩu" />
          </label>
          <label>Tổng tiền buổi<MoneyInput value={f.total} onChange={(n) => set({ total: n })} /></label>
        </div>

        <div className="mut text-sm">Chọn những người tham gia (người nợ bạn):</div>
        <div className="chips">
          {debtors.map((p) => (
            <div key={p.id} className={`chip ${p.id in f.pick ? "on" : ""}`} onClick={() => toggle(p.id)}>
              {p.id in f.pick ? "✓" : "○"} {p.name}
            </div>
          ))}
          <div className="chip" onClick={() => setF((x) => ({ ...x, pick: { ...Object.fromEntries(debtors.map((d) => [d.id, 0])), ...x.pick } }))}>Chọn tất cả</div>
        </div>

        <div className="shares">
          {debtors.filter((p) => p.id in f.pick).map((p) => (
            <div className="share" key={p.id}>
              <span>{p.name}</span>
              <MoneyInput value={f.pick[p.id]} onChange={(n) => set({ pick: { ...f.pick, [p.id]: n } })} />
            </div>
          ))}
        </div>

        <div className="row">
          <button className="btn sec sm" onClick={splitEq}>Chia đều tổng tiền</button>
          {sum > 0 && (
            <span className="mut text-sm">
              Tổng các phần: {money(sum)}{f.total && f.total !== sum ? ` (lệch ${money(f.total - sum)} so với tổng tiền)` : ""}
            </span>
          )}
        </div>
        <label className="lbl mb-3">Ghi chú<input className="input" value={f.note} onChange={(e) => set({ note: e.target.value })} /></label>
        <div className="row">
          <button className="btn" disabled={busy} onClick={save}>{f.id ? "Lưu thay đổi" : "Lưu buổi"}</button>
          {f.id && <button className="btn sec" onClick={() => setF(blank())}>Hủy</button>}
        </div>
        <p className="mut m-0 text-xs">Mỗi người có thể có số tiền riêng. Bạn là người trả trước nên không cần nhập phần của mình.</p>
      </div>

      <h2 className="mx-1 mb-2 mt-4 text-base font-semibold">Danh sách các buổi ({sessions.length})</h2>
      {sessions.length ? sessions.map((s) => (
        <div className="card scroll" key={s.id}>
          <div className="row" style={{ marginBottom: 6 }}>
            <div style={{ flex: 1 }}>
              <b>{s.title}</b> <span className="mut">· {fmtDT(s.occurred_at)}</span>
              {s.note && <div className="mut text-sm">{s.note}</div>}
            </div>
            <b>{money(s.items.reduce((a, i) => a + i.amount, 0))}</b>
            <button className="btn sec sm" onClick={() => edit(s.id)}>Sửa</button>
            <button className="btn del sm" onClick={() => {
              if (confirm("Xóa buổi này?")) deleteSession(s.id).catch((e) => alert(e.message));
            }}>Xóa</button>
          </div>
          <table className="tbl">
            <thead><tr><th>Người</th><th className="n">Phải trả buổi này</th><th>Tình trạng (tính theo tổng đã trả)</th></tr></thead>
            <tbody>
              {s.items.map((i) => {
                const d = ledgerOf(i.debtor_id).debts.find((x) => x.sid === s.id);
                return (
                  <tr key={i.debtor_id}>
                    <td>{nameOf(i.debtor_id)}</td>
                    <td className="n">{money(i.amount)}</td>
                    <td>
                      {!d ? "" : d.left === 0 ? <span className="tag p">Đã trả</span>
                        : d.paid ? <span className="tag h">Trả một phần, còn {money(d.left)}</span>
                        : <span className="tag d">Chưa trả</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )) : <div className="card empty">Chưa có buổi nào.</div>}
    </>
  );
}
