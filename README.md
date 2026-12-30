# Nhật ký bé Mây (Next.js + Vercel + n8n)

Web app mobile-first (cài được ra màn hình chính điện thoại như app thật) kết nối với workflow n8n **`may`** để ghi hoạt động của bé Mây thẳng vào Google Sheet **Mây** (`Trang tính1`) và xem tổng kết tab **`3 ngày`**.

## Webhook n8n đã được thêm sẵn vào workflow `may`

- **Ghi dữ liệu (`POST`)**: `https://n8n.srv2218403.hstgr.cloud/webhook/may-log`
- **Tổng kết 3 ngày (`GET`)**: `https://n8n.srv2218403.hstgr.cloud/webhook/may-summary`

*(Bot Zalo cũ vẫn hoạt động bình thường song song.)*

## Cách deploy lên Vercel

1. Đẩy thư mục này lên một repo GitHub (private hoặc public).
2. Vào [vercel.com](https://vercel.com) → **Add New Project** → chọn repo vừa tạo.
3. Trong mục **Environment Variables**, thêm (tất cả đều có giá trị mặc định/tùy chọn):
   - `N8N_LOG_WEBHOOK_URL` = `https://n8n.srv2218403.hstgr.cloud/webhook/may-log`
   - `N8N_SUMMARY_WEBHOOK_URL` = `https://n8n.srv2218403.hstgr.cloud/webhook/may-summary`
   - `APP_PIN` = *(tùy chọn)* mã PIN khóa app, ví dụ `1234`
   - `SESSION_SECRET` = *(tùy chọn)* chuỗi ngẫu nhiên dùng ký cookie khi bật `APP_PIN`
   - `ZALO_CHAT_ID` = *(tùy chọn)* Zalo Chat ID nếu muốn web app cũng hẹn giờ nhắn Zalo `"Đã ngủ 1h45p"` khi bé ngủ trước 19h
   - `N8N_WEBHOOK_SECRET` = *(tùy chọn)* nếu bạn bật Header Auth trên 2 node Webhook trong n8n
4. Nhấn **Deploy**.

## Cài ra màn hình chính điện thoại

- **iPhone (Safari):** Mở link Vercel → nút **Chia sẻ** → **Thêm vào Màn hình chính**.
- **Android (Chrome):** Mở link Vercel → menu `⋮` → **Cài đặt ứng dụng / Thêm vào màn hình chính**.

## Chạy thử trên máy

```bash
npm install
npm run dev
```
