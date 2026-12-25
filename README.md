# Trang giới thiệu Nhớ Ngày Giỗ

[![Site](https://github.com/ngthotuan/nho-ngay-gio/actions/workflows/site.yml/badge.svg)](https://github.com/ngthotuan/nho-ngay-gio/actions/workflows/site.yml)

Trang chính, chính sách riêng tư và trang hỗ trợ của ứng dụng Nhớ Ngày Giỗ trên Android và iPhone: <https://ngthotuan.github.io/nho-ngay-gio/>

Trang tĩnh, không cookie, không tải gì từ nơi khác, không cần cài thư viện nào.

| Trang | Đường dẫn |
|---|---|
| Trang chính | `/` |
| Chính sách riêng tư | `/chinh-sach-rieng-tu.html` |
| Hỗ trợ, xóa dữ liệu | `/ho-tro.html` |

## Tự động

Mỗi lần đẩy lên `main`, GitHub Actions dựng trang, kiểm rồi đăng lên GitHub Pages. Kiểm không đạt thì không đăng, trang cũ giữ nguyên. Pull request chỉ dựng và kiểm.

## Sửa trang

| Muốn đổi | Sửa ở |
|---|---|
| Tên nhà phát triển, ngày hiệu lực của chính sách, địa chỉ, đường dẫn Google Play và App Store | `site.config.json` |
| Email liên hệ | Settings, Secrets and variables, Actions, secret `PUBLISHER_EMAIL`, rồi chạy lại workflow Site |
| Lời và bố cục | `build.mjs` |
| Kiểu dáng | `src/style.css` |
| Màu, ảnh, video, bảng ngày âm, lời chính sách | lấy từ ứng dụng bằng `npm run sync` |

Để trống `playUrl` hoặc `appStoreUrl` thì trang ghi "Sắp có"; điền vào thì thành nút cài. Riêng Google Play, nút chỉ hiện khi trang của ứng dụng trên đó đã mở: mỗi 6 giờ GitHub Actions dựng lại và kiểm một lần. Nút đã hiện thì bỏ phần `schedule` trong workflow Site. Email không nằm trong repo vì repo công khai, và trên trang chỉ hiện khi người xem bấm.

## Chạy trên máy

Cần Node 24 trở lên và Chrome.

```bash
npm run build     # dựng dist/, mở thử dist/index.html
npm test          # dựng, kiểm liên kết, kiểm bằng Chrome ở nhiều cỡ màn hình
npm run release   # như trên, và báo lỗi nếu còn thiếu tên, email, ngày hiệu lực
```

`npm run sync` cần mã ứng dụng, `cwebp`, `ffmpeg`, và file `site.local.json` (git bỏ qua): `{ "email": "...", "app": "đường dẫn tới ứng dụng" }`. Có mã ứng dụng thì `npm run check` còn so từng ngày trên trang với cách tính của ứng dụng.

## Phông chữ

Be Vietnam Pro và Noto Serif, SIL Open Font License 1.1, xem `static/fonts/`.
