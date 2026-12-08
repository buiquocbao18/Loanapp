"use client";

import { useEffect, useState } from "react";
import { useData } from "@/lib/data";
import { fmtDT, money, nowInputs } from "@/lib/format";

export default function BillModal({ debtorId, onClose }: { debtorId: string; onClose: () => void }) {
  const { debtors, ledgerOf, rate } = useData();
  const [onlyOpen, setOnlyOpen] = useState(true);
  const [showInterest, setShowInterest] = useState(false);

  useEffect(() => {
    document.body.classList.add("billopen");
    return () => document.body.classList.remove("billopen");
  }, []);

  const name = debtors.find((d) => d.id === debtorId)?.name ?? "";
  const l = ledgerOf(debtorId);
  const debts = l.debts.filter((d) => !onlyOpen || d.left > 0);
  const created = `${nowInputs().date.split("-").reverse().join("/")} ${nowInputs().time}`;

  function copy() {
    let t = `BẢNG KÊ CÔNG NỢ - ${name}\nNgày lập: ${created}\n\n`;
    for (const d of debts) {
      t += `• ${fmtDT(d.at)} - ${d.title}: ${money(d.amount)}`;
      if (d.paid) t += ` (đã trả ${money(d.paid)}, còn ${money(d.left)})`;
      if (showInterest) t += ` | lãi ${money(d.interest)}`;
      t += "\n";
    }
    if (l.pays.length) {
      t += "\nĐã trả:\n";
      for (const p of l.pays) t += `• ${fmtDT(p.paid_at)}: −${money(p.amount)}\n`;
    }
    t += `\nTỔNG CÒN NỢ: ${money(Math.max(0, l.balance))}`;
    if (showInterest) t += `\nLãi tham khảo (${rate}%/tháng): ${money(l.interest)}`;
    navigator.clipboard
      ?.writeText(t)
      .then(() => alert("Đã sao chép, bạn dán vào Zalo/Messenger được."))
      .catch(() => prompt("Sao chép nội dung:", t));
  }

  return (
    <div className="bill-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bill">
        <div className="row no-print">
          <label style={{ flexDirection: "row", alignItems: "center" }}>
            <input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} /> Chỉ hiện khoản còn nợ
          </label>
          <label style={{ flexDirection: "row", alignItems: "center" }}>
            <input type="checkbox" checked={showInterest} onChange={(e) => setShowInterest(e.target.checked)} /> Hiện lãi {rate}%/tháng
          </label>
          <span style={{ flex: 1 }} />
          <button className="btn sec sm" onClick={copy}>📋 Sao chép chữ</button>
          <button className="btn sm" onClick={() => window.print()}>🖨 In / Lưu PDF</button>
          <button className="btn sec sm" onClick={onClose}>✕ Đóng</button>
        </div>

        <h2>🧾 BẢNG KÊ CÔNG NỢ</h2>
        <div className="mut">
          Người nợ: <b style={{ color: "var(--ink)" }}>{name}</b> · Ngày lập: {created}
        </div>

        <h3>Các khoản nợ</h3>
        {debts.length ? (
          <div className="scroll">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Ngày giờ</th><th>Nội dung</th><th className="n">Số tiền</th><th className="n">Đã trả</th><th className="n">Còn nợ</th>
                  {showInterest && <th className="n">Lãi</th>}
                </tr>
              </thead>
              <tbody>
                {debts.map((d) => (
                  <tr key={d.sid}>
                    <td>{fmtDT(d.at)}</td>
                    <td>{d.title}</td>
                    <td className="n">{money(d.amount)}</td>
                    <td className="n">{d.paid ? money(d.paid) : "—"}</td>
                    <td className="n"><b>{money(d.left)}</b></td>
                    {showInterest && <td className="n">{money(d.interest)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">Không có khoản nợ nào.</div>
        )}

        {l.pays.length > 0 && (
          <>
            <h3>Các lần đã trả</h3>
            <table className="tbl">
              <tbody>
                {l.pays.map((p) => (
                  <tr key={p.id}>
                    <td>{fmtDT(p.paid_at)}</td>
                    <td>{p.note || "Trả tiền"}</td>
                    <td className="n">−{money(p.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        <div className="tot">
          <span>TỔNG CÒN NỢ</span>
          <span className={l.balance > 0 ? "debt" : "ok"}>{money(Math.max(0, l.balance))}</span>
        </div>
        {l.balance < 0 && <div className="mut">Bạn đã trả dư {money(-l.balance)}.</div>}
        {showInterest && (
          <div style={{ display: "flex", justifyContent: "space-between", color: "#8a5a00" }}>
            <span>Lãi tham khảo ({rate}%/tháng, tính theo ngày)</span>
            <b>{money(l.interest)}</b>
          </div>
        )}
      </div>
    </div>
  );
}
