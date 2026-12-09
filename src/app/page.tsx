"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Avatar from "@/components/Avatar";
import BillModal from "@/components/BillModal";
import { AreaChart, BarChart } from "@/components/Charts";
import { useData } from "@/lib/data";
import { fmtDate, fmtTime, money } from "@/lib/format";
import { useUserEmail } from "@/lib/useUser";

/** Số tiền lớn, chữ "₫" làm mờ như mẫu thiết kế. */
function Big({ n }: { n: number }) {
  return (
    <span className="big">
      {Math.round(n).toLocaleString("vi-VN")}
      <span className="dec"> ₫</span>
    </span>
  );
}

const Arrow = ({ href }: { href: string }) => (
  <Link href={href} className="arrow" aria-label="Mở">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  </Link>
);

export default function Overview() {
  const { loading, debtors, sessions, payments, rate, ledgerOf, setRate } = useData();
  const router = useRouter();
  const email = useUserEmail();
  const [bill, setBill] = useState<string | null>(null);
  const [rateText, setRateText] = useState<string | null>(null);
  const [mode, setMode] = useState<"debt" | "paid">("debt");

  if (loading) return <div className="empty">Đang tải…</div>;

  const name = email.split("@")[0];
  const rows = debtors.map((p) => ({ p, l: ledgerOf(p.id) })).sort((a, b) => b.l.balance - a.l.balance);
  const tot = rows.reduce((a, r) => a + r.l.totalDebt, 0);
  const paid = rows.reduce((a, r) => a + r.l.paidTotal, 0);
  const owe = rows.reduce((a, r) => a + Math.max(0, r.l.balance), 0);
  const owing = rows.filter((r) => r.l.balance > 0);
  const pct = tot ? Math.round((paid / tot) * 100) : 0;

  // 6 tháng gần nhất
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return { key: `${d.getFullYear()}-${d.getMonth()}`, label: `T${d.getMonth() + 1}`, debt: 0, paid: 0 };
  });
  const slot = (iso: string) => {
    const d = new Date(iso);
    return months.find((m) => m.key === `${d.getFullYear()}-${d.getMonth()}`);
  };
  for (const s of sessions) {
    const m = slot(s.occurred_at);
    if (m) m.debt += s.items.reduce((a, i) => a + i.amount, 0);
  }
  for (const p of payments) {
    const m = slot(p.paid_at);
    if (m) m.paid += p.amount;
  }

  // Còn nợ cộng dồn theo thời gian
  const events = [
    ...sessions.map((s) => ({ ms: Date.parse(s.occurred_at), v: s.items.reduce((a, i) => a + i.amount, 0) })),
    ...payments.map((p) => ({ ms: Date.parse(p.paid_at), v: -p.amount })),
  ].sort((a, b) => a.ms - b.ms);
  let run = 0;
  const series = events.map((e) => (run += e.v));

  const weekAgo = Date.now() - 7 * 864e5;
  const week = payments.filter((p) => Date.parse(p.paid_at) >= weekAgo);
  const weekSum = week.reduce((a, p) => a + p.amount, 0);
  const nameOf = (id: string) => debtors.find((d) => d.id === id)?.name ?? "(đã xóa)";
  const recent = payments.slice(0, 6);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 px-1">
        <h1 className="page-title">
          Chào mừng trở lại{name && <>, <span>{name}</span></>}
        </h1>
        <div className="flex gap-2">
          <Link href="/sessions" className="btn">＋ Thêm buổi</Link>
          <Link href="/payments" className="btn sec">＋ Ghi khoản trả</Link>
        </div>
      </div>

      {!debtors.length && (
        <div className="card empty">
          Chưa có ai. Vào tab <b>Bạn bè</b> để thêm người đầu tiên (hoặc <b>Nhập dữ liệu cũ</b>).
        </div>
      )}

      <div className="bento">
        {/* Thẻ xanh: tổng cho mượn */}
        <section className="card a-gold">
          <div className="chead">
            <div className="grow">
              <h3>Tổng quan nợ</h3>
              <div className="sub2">Tổng số tiền đã cho mượn</div>
            </div>
            <Arrow href="/sessions" />
          </div>
          <div className="gcard">
            <small>Tổng đã cho mượn/ứng</small>
            <div className="amt">{money(tot)}</div>
            <div className="foot">
              <span>{owing.length} người còn nợ</span>
              <span>Đã thu {pct}%</span>
            </div>
          </div>
        </section>

        <section className="card a-week">
          <div className="mut text-sm">Thu được trong 7 ngày qua</div>
          <div className="mt-1 flex items-center justify-between gap-2">
            <div className="text-2xl font-semibold tracking-tight">+{money(weekSum)}</div>
            <span className="badge">{week.length} lần</span>
          </div>
        </section>

        {/* Biểu đồ cột */}
        <section className="card a-chart">
          <div className="chead">
            <div className="grow">
              <h3>{mode === "debt" ? "Nợ phát sinh" : "Tiền đã thu"}</h3>
              <div className="sub2">6 tháng gần nhất</div>
            </div>
            <div className="seg">
              <button className={mode === "debt" ? "on" : ""} onClick={() => setMode("debt")}>Phát sinh</button>
              <button className={mode === "paid" ? "on" : ""} onClick={() => setMode("paid")}>Đã thu</button>
            </div>
          </div>
          <BarChart data={months.map((m) => ({ label: m.label, value: mode === "debt" ? m.debt : m.paid }))} />
        </section>

        {/* Còn phải thu + đường */}
        <section className="card a-bal">
          <div className="chead">
            <div className="grow">
              <h3>Còn phải thu</h3>
              <div className="sub2">Tổng còn nợ hiện tại</div>
            </div>
            <Arrow href="/payments" />
          </div>
          <div className="text-center">
            <div className="mut text-xs">Tổng còn nợ</div>
            <Big n={owe} />
          </div>
          <AreaChart values={series} />
          <div className="flex gap-2">
            <Link href="/sessions" className="btn" style={{ flex: 1, justifyContent: "center" }}>Thêm buổi ↑</Link>
            <Link href="/payments" className="btn sec" style={{ flex: 1, justifyContent: "center" }}>Nhận tiền ↓</Link>
          </div>
        </section>

        {/* Lãi tham khảo */}
        <section className="card a-intr">
          <div className="chead">
            <div className="grow">
              <h3>Lãi tham khảo từng người</h3>
              <div className="sub2">Không cộng vào tổng nợ</div>
            </div>
            <label className="flex items-center gap-1 text-sm">
              <input
                className="input" style={{ width: 66, padding: "6px 8px" }}
                type="number" step="0.1" min="0"
                value={rateText ?? String(rate)}
                onChange={(e) => setRateText(e.target.value)}
                onBlur={() => {
                  if (rateText !== null) {
                    const v = parseFloat(rateText);
                    setRateText(null);
                    if (!isNaN(v) && v >= 0 && v !== rate) setRate(v).catch((e) => alert(e.message));
                  }
                }}
              />
              %/năm
            </label>
          </div>
          <div className="softbox" style={{ maxHeight: 190, overflowY: "auto" }}>
            {owing.length ? (
              [...owing].sort((a, b) => b.l.interest - a.l.interest).map(({ p, l }) => (
                <Link key={p.id} href={`/person/${p.id}`} className="flex items-center justify-between gap-2 py-1.5" style={{ color: "inherit", textDecoration: "none" }}>
                  <span className="who" style={{ fontWeight: 500 }}><Avatar name={p.name} />{p.name}</span>
                  <span className="font-semibold" style={{ color: "var(--amber)" }}>{money(l.interest)}</span>
                </Link>
              ))
            ) : <div className="mut text-sm">Không ai còn nợ 🎉</div>}
          </div>
          <p className="mut mt-3 text-xs">
            Lãi tính riêng cho từng người: lãi đơn theo ngày (lãi/năm ÷ 365 × số ngày nợ) trên số gốc người đó còn nợ, đến hôm nay.
          </p>
        </section>

        {/* Bảng từng người */}
        <section className="card a-table scroll">
          <div className="chead">
            <div className="grow">
              <h3>Từng người</h3>
              <div className="sub2">Bấm vào tên để xem chi tiết</div>
            </div>
          </div>
          {rows.length ? (
            <table className="tbl">
              <thead>
                <tr>
                  <th>Tên</th><th className="n hm">Tổng nợ</th><th className="n hm">Đã trả</th><th className="n">Còn nợ</th>
                  <th className="n hm">Lãi tham khảo</th><th className="hm">Tiến độ</th><th className="no-print" />
                </tr>
              </thead>
              <tbody>
                {rows.map(({ p, l }) => {
                  const pc = l.totalDebt ? Math.min(100, (l.paidTotal / l.totalDebt) * 100) : 0;
                  return (
                    <tr key={p.id} className="click" onClick={() => router.push(`/person/${p.id}`)}>
                      <td>
                        <div className="who"><Avatar name={p.name} />
                          <div>{p.name}<div className="mut text-xs font-normal">{l.last ? "Trả gần nhất " + fmtDate(l.last) : "Chưa trả lần nào"}</div></div>
                        </div>
                      </td>
                      <td className="n hm">{money(l.totalDebt)}</td>
                      <td className="n ok hm">{money(l.paidTotal)}</td>
                      <td className={`n ${l.balance > 0 ? "debt" : "ok"}`}>
                        {l.balance > 0 ? money(l.balance) : l.balance < 0 ? "Dư " + money(-l.balance) : "Hết nợ ✓"}
                      </td>
                      <td className="n intr hm">{money(l.interest)}</td>
                      <td className="hm"><div className="bar"><i style={{ width: pc + "%" }} /></div></td>
                      <td className="n no-print">
                        <button className="btn sec sm" onClick={(e) => { e.stopPropagation(); setBill(p.id); }}>🧾 Bill</button>
                      </td>
                    </tr>
                  );
                })}
                <tr>
                  <td><b>Cộng</b></td>
                  <td className="n hm"><b>{money(tot)}</b></td>
                  <td className="n ok hm">{money(paid)}</td>
                  <td className="n debt">{money(owe)}</td>
                  <td className="n mut hm">—</td>
                  <td className="hm" /><td />
                </tr>
              </tbody>
            </table>
          ) : <div className="empty">Chưa có dữ liệu.</div>}
        </section>

        {/* Người còn nợ */}
        <section className="card a-people">
          <div className="chead">
            <div className="grow">
              <h3>Còn nợ nhiều nhất</h3>
              <div className="sub2">{owing.length} người chưa trả hết</div>
            </div>
            <Arrow href="/people" />
          </div>
          <div className="softbox">
            {owing.length ? (
              <>
                <div className="avstack">
                  {owing.slice(0, 4).map(({ p }) => (
                    <span key={p.id} title={p.name}><Avatar name={p.name} large /></span>
                  ))}
                  {owing.length > 4 && <span className="avatar lg more">+{owing.length - 4}</span>}
                </div>
                <div className="mt-3 text-sm">
                  {owing.slice(0, 3).map(({ p, l }) => (
                    <div key={p.id} className="flex justify-between py-0.5">
                      <span>{p.name}</span><span className="debt">{money(l.balance)}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : <div className="mut text-sm">Không ai còn nợ 🎉</div>}
          </div>
        </section>

        {/* Lịch sử thanh toán */}
        <section className="card a-hist scroll">
          <div className="chead">
            <div className="grow">
              <h3>Lịch sử thanh toán</h3>
              <div className="sub2">Các khoản trả gần đây</div>
            </div>
            <Arrow href="/payments" />
          </div>
          {recent.length ? (
            <table className="tbl">
              <thead><tr><th>Tên</th><th>Ngày</th><th>Giờ</th><th>Trạng thái</th><th className="n">Số tiền</th></tr></thead>
              <tbody>
                {recent.map((p) => (
                  <tr key={p.id}>
                    <td><div className="who"><Avatar name={nameOf(p.debtor_id)} />{nameOf(p.debtor_id)}</div></td>
                    <td>{fmtDate(p.paid_at)}</td>
                    <td>{fmtTime(p.paid_at)}</td>
                    <td><span style={{ color: "#22c55e" }}>●</span> Đã thu</td>
                    <td className="n ok">{money(p.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <div className="empty">Chưa có khoản trả nào.</div>}
        </section>
      </div>

      {bill && <BillModal debtorId={bill} onClose={() => setBill(null)} />}
    </>
  );
}
