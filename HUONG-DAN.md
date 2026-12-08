# Sổ nợ – Next.js + Supabase

## 1. Tạo Supabase (một lần)
1. supabase.com → New project (miễn phí).
2. **SQL Editor → New query**, dán toàn bộ file `supabase/schema.sql` → Run.
3. **Authentication → Providers → Email**: bật. Nên tắt "Confirm email" nếu muốn đăng nhập ngay.
4. **Project Settings → API**: copy `Project URL` và `anon public key` (KHÔNG dùng `service_role`).

## 2. Chạy trên máy
```powershell
cd so-no-app
copy .env.example .env.local   # rồi mở .env.local điền 2 giá trị ở trên
npm run dev
```
Mở http://localhost:3000, bấm "Tạo tài khoản", đăng nhập.

## 3. Nhập dữ liệu cũ
Ở trang HTML cũ bấm "⬇ Sao lưu" → ở app mới vào tab "Nhập dữ liệu cũ" chọn file. Chỉ nhập một lần.

## 4. Đưa lên Vercel
1. Đẩy thư mục `so-no-app` lên một repo GitHub (không đẩy `.env.local`).
2. vercel.com → Add New Project → chọn repo.
3. Environment Variables: thêm `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Deploy. Nếu bật xác nhận email: Supabase → Authentication → URL Configuration → đặt Site URL là link Vercel.

## Cấu trúc
- `supabase/schema.sql` – bảng + bảo mật RLS
- `src/lib/ledger.ts` – tính nợ, trừ nợ cũ nhất trước, lãi tham khảo
- `src/lib/data.tsx` – tải/ghi dữ liệu Supabase
- `src/app/*` – các trang; `src/components/BillModal.tsx` – bill
