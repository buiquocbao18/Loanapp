"use client";

import { useState } from "react";
import { useData, type OldData } from "@/lib/data";

export default function ImportPage() {
  const { debtors, importOld } = useData();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function onFile(file: File | undefined) {
    if (!file) return;
    setMsg("");
    let d: OldData;
    try {
      d = JSON.parse(await file.text());
      if (!Array.isArray(d.people) || !Array.isArray(d.sessions) || !Array.isArray(d.payments)) throw 0;
    } catch {
      return setMsg("File không hợp lệ. Hãy chọn file sao lưu .json từ trang sổ nợ cũ (nút “Sao lưu”).");
    }
    const warn = debtors.length
      ? "Tài khoản này đã có dữ liệu. Nhập thêm sẽ tạo thêm các bạn và khoản nợ trùng. Vẫn tiếp tục?"
      : `Nhập ${d.people.length} bạn, ${d.sessions.length} buổi, ${d.payments.length} khoản trả?`;
    if (!confirm(warn)) return;
    setBusy(true);
    try {
      await importOld(d);
      setMsg(`Đã nhập xong: ${d.people.length} bạn, ${d.sessions.length} buổi, ${d.payments.length} khoản trả.`);
    } catch (e) {
      setMsg("Lỗi: " + (e instanceof Error ? e.message : String(e)));
    }
    setBusy(false);
  }

  return (
    <div className="card">
      <h2>Nhập dữ liệu từ trang sổ nợ cũ</h2>
      <p className="mut text-sm">
        Ở trang cũ, bấm <b>⬇ Sao lưu</b> để tải file .json, rồi chọn file đó ở đây. Chỉ nên nhập <b>một lần</b>.
      </p>
      <input type="file" accept=".json,application/json" disabled={busy} onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
      {busy && <p>Đang nhập…</p>}
      {msg && <p className="mt-3">{msg}</p>}
    </div>
  );
}
