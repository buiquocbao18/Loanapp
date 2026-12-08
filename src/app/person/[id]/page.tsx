"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import Avatar from "@/components/Avatar";
import BillModal from "@/components/BillModal";
import { useData } from "@/lib/data";
import { fmtDT, money } from "@/lib/format";

export default function PersonPage() {
  const { id } = useParams<{ id: string }>();
  const { loading, debtors, ledgerOf, rate } = useData();
  const [bill, setBill] = useState(false);

  if (loading) return <div className="empty">Đang tải…</div>;
  const p = debtors.find((d) => d.id === id);
  if (!p) return <div className="card empty">Không tìm thấy người này. <Link href="/" className="underline">Về tổng quan</Link></div>;
  const l = ledgerOf(id);

  return (
    <>
      <div className="row no-print">
        <Link href="/" className="btn sec sm">← Quay lại</Link>
        <Link href={`/payments?debtor=${id}`} className="btn sm">+ Ghi khoản trả</Link>
        <button className="btn sm" onClick={() => setBill(true)}>🧾 Xem bill</button>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-2 md:grid-cols-5">
        <div className="stat blue"><small>Bạn</small><div className="who"><Avatar name={p.name} large /><b style={{ fontSize: 18 }}>{p.name}</b></div></div>
        <div className="stat violet"><small><span className="ico">💰</span>Tổng nợ ({l.debts.length} buổi)</small><b>{money(l.totalDebt)}</b></div>
        <div className="stat green"><small><span className="ico">✅</span>Đã trả ({l.pays.length} lần)</small><b className="ok">{money(l.paidTotal)}</b></div>
        <div className="stat rose"><small><span className="ico">⏳</span>{l.balance < 0 ? "Trả dư" : "Còn nợ"}</small><b className={l.balance > 0 ? "debt" : "ok"}>{money(Math.abs(l.balance))}</b></div>
        <div className="stat amber"><small><span className="ico">📈</span>Lãi tham khảo ({rate}%/tháng)</small><b style={{ color: "var(--amber)" }}>{money(l.interest)}</b></div>
      </div>

      <div className="card scroll">
        <h2>Chi tiết từng buổi</h2>
        {l.debts.length ? (
          <>
            <table className="tbl">
              <thead>
                <tr>
                  <th>Ngày giờ</th><th>Buổi</th><th className="n">Số tiền</th><th className="n">Đã trừ</th><th className="n">Còn lại</th>
                  <th className="n">Đã nợ</th><th className="n">Lãi tham khảo</th><th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {l.debts.map((d) => (
                  <tr key={d.sid}>
                    <td>{fmtDT(d.at)}</td>
                    <td>{d.title}{d.note && <div className="mut text-xs">{d.note}</div>}</td>
                    <td className="n">{money(d.amount)}</td>
                    <td className="n ok">{money(d.paid)}</td>
                    <td className={`n ${d.left ? "debt" : ""}`}>{money(d.left)}</td>
                    <td className="n mut">{d.days} ngày</td>
                    <td className="n intr">{money(d.interest)}</td>
                    <td>
                      {d.left === 0 ? <span className="tag p">Đã trả</span>
                        : d.paid ? <span className="tag h">Trả một phần</span>
                        : <span className="tag d">Chưa trả</span>}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={2}><b>Cộng</b></td>
                  <td className="n"><b>{money(l.totalDebt)}</b></td>
                  <td className="n ok"><b>{money(l.paidTotal)}</b></td>
                  <td className="n debt"><b>{money(Math.max(0, l.balance))}</b></td>
                  <td /><td className="n intr"><b>{money(l.interest)}</b></td><td />
                </tr>
              </tbody>
            </table>
            <p className="mut mt-2 text-xs">Tiền trả được trừ vào các buổi cũ nhất trước. Cột lãi chỉ để tham khảo, không cộng vào tổng.</p>
          </>
        ) : <div className="empty">Chưa có buổi nào.</div>}
      </div>

      <div className="card scroll">
        <h2>Sổ cộng dồn theo ngày</h2>
        {l.events.length ? (
          <table className="tbl">
            <thead>
              <tr><th>Ngày giờ</th><th>Nội dung</th><th className="n">Phát sinh nợ</th><th className="n">Đã trả</th><th className="n">Còn nợ cộng dồn</th></tr>
            </thead>
            <tbody>
              {l.events.map((e, i) => (
                <tr key={i}>
                  <td>{fmtDT(e.at)}</td>
                  <td>{e.t === "p" ? "💵 " : ""}{e.title}</td>
                  <td className="n debt">{e.t === "d" ? "+" + money(e.v) : ""}</td>
                  <td className="n ok">{e.t === "p" ? "−" + money(e.v) : ""}</td>
                  <td className="n">{money(e.run)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <div className="empty">Chưa có phát sinh.</div>}
      </div>

      {bill && <BillModal debtorId={id} onClose={() => setBill(false)} />}
    </>
  );
}
