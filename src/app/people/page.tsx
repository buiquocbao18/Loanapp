"use client";

import { useState } from "react";
import Avatar from "@/components/Avatar";
import { useData } from "@/lib/data";

export default function People() {
  const { loading, debtors, addDebtor, renameDebtor, deleteDebtor } = useData();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    try { await fn(); } catch (e) { alert(e instanceof Error ? e.message : String(e)); }
    setBusy(false);
  }

  return (
    <>
      <form
        className="card"
        onSubmit={(e) => {
          e.preventDefault();
          const v = name.trim();
          if (!v) return;
          if (debtors.some((d) => d.name.toLowerCase() === v.toLowerCase())) return alert("Tên này đã có.");
          run(async () => { await addDebtor(v); setName(""); });
        }}
      >
        <h2>Thêm bạn</h2>
        <div className="row">
          <label style={{ flex: 1, minWidth: 180 }}>
            Tên
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="VD: Minh" />
          </label>
          <button className="btn" disabled={busy}>Thêm</button>
        </div>
      </form>

      <div className="card">
        <h2>Danh sách ({debtors.length})</h2>
        {loading ? <div className="empty">Đang tải…</div> : debtors.length ? (
          <table className="tbl">
            <tbody>
              {debtors.map((p) => (
                <tr key={p.id}>
                  <td><div className="who"><Avatar name={p.name} />{p.name}</div></td>
                  <td className="n">
                    <button className="btn sec sm" disabled={busy} onClick={() => {
                      const v = prompt("Tên mới:", p.name);
                      if (v && v.trim()) run(() => renameDebtor(p.id, v.trim()));
                    }}>Đổi tên</button>{" "}
                    <button className="btn del sm" disabled={busy} onClick={() => {
                      if (confirm(`Xóa ${p.name}? Mọi khoản nợ và khoản trả của người này cũng bị xóa.`)) run(() => deleteDebtor(p.id));
                    }}>Xóa</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <div className="empty">Chưa có ai.</div>}
      </div>
    </>
  );
}
