"use client";

import { useEffect, useState } from "react";
import MoneyInput from "@/components/MoneyInput";
import { useData } from "@/lib/data";
import { fmtDT, fromInputs, money, nowInputs } from "@/lib/format";

export default function Payments() {
  const { loading, debtors, payments, addPayment, deletePayment } = useData();
  const init = nowInputs();
  const [who, setWho] = useState("");
  const [date, setDate] = useState(init.date);
  const [time, setTime] = useState(init.time);
  const [amount, setAmount] = useState(0);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("debtor");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (q) setWho(q);
  }, []);

  if (loading) return <div className="empty">Đang tải…</div>;
  if (!debtors.length) return <div className="card empty">Hãy thêm bạn bè trước.</div>;

  const current = who && debtors.some((d) => d.id === who) ? who : debtors[0].id;
  const nameOf = (id: string) => debtors.find((d) => d.id === id)?.name ?? "(đã xóa)";

  async function save() {
    if (!amount || !date) return alert("Nhập ngày và số tiền.");
    setBusy(true);
    try {
      await addPayment({ debtor_id: current, paid_at: fromInputs(date, time), amount, note: note.trim() });
      setAmount(0);
      setNote("");
    } catch (e) {
      alert(e instanceof Error ? e.message : String(e));
    }
    setBusy(false);
  }

  return (
    <>
      <div className="card">
        <h2>➕ Ghi khoản bạn trả</h2>
        <div className="row">
          <label>Ngày trả<input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label>Giờ<input className="input" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
          <label>Người trả
            <select className="input" value={current} onChange={(e) => setWho(e.target.value)}>
              {debtors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </label>
          <label>Số tiền<MoneyInput value={amount} onChange={setAmount} /></label>
          <label style={{ flex: 1, minWidth: 140 }}>Ghi chú<input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Chuyển khoản / tiền mặt…" /></label>
          <button className="btn" disabled={busy} onClick={save}>Lưu</button>
        </div>
      </div>

      <div className="card scroll">
        <h2>Lịch sử trả ({payments.length})</h2>
        {payments.length ? (
          <table className="tbl">
            <thead><tr><th>Ngày giờ</th><th>Người trả</th><th className="n">Số tiền</th><th>Ghi chú</th><th /></tr></thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td>{fmtDT(p.paid_at)}</td>
                  <td>{nameOf(p.debtor_id)}</td>
                  <td className="n ok">{money(p.amount)}</td>
                  <td className="mut">{p.note}</td>
                  <td className="n">
                    <button className="btn del sm" onClick={() => {
                      if (confirm("Xóa khoản trả này?")) deletePayment(p.id).catch((e) => alert(e.message));
                    }}>Xóa</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <div className="empty">Chưa có khoản trả nào.</div>}
      </div>
    </>
  );
}
