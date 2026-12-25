# Trang giới thiệu Nhớ Ngày Giỗ

[![Site](https://github.com/ngthotuan/nho-ngay-gio/actions/workflows/site.yml/badge.svg)](https://github.com/ngthotuan/nho-ngay-gio/actions/workflows/site.yml)

Trang chính, chính sách riêng tư và trang hỗ trợ của ứng dụng Nhớ Ngày Giỗ trên Android và iPhone, bằng tiếng Việt và tiếng Anh: <https://ngthotuan.github.io/nho-ngay-gio/>

Trang tĩnh, không cookie, không tải gì từ nơi khác, không cần cài thư viện nào, không tự chuyển theo ngôn ngữ trình duyệt.

| Trang | Tiếng Việt | English |
|---|---|---|
| Trang chính | `/` | `/en/` |
| Chính sách riêng tư | `/chinh-sach-rieng-tu/` | `/en/privacy/` |
| Hỗ trợ, xóa dữ liệu | `/ho-tro/` | `/en/support/` |

Hai địa chỉ cũ `/chinh-sach-rieng-tu.html` và `/ho-tro.html` vẫn mở đủ nội dung (không chuyển hướng), vì Google Play và ứng dụng 1.0.0 đang trỏ tới đó. `npm run check` báo lỗi nếu mất.

## Tự động

Mỗi lần đẩy lên `main`, GitHub Actions dựng trang, kiểm rồi đăng lên GitHub Pages. Kiểm không đạt thì không đăng, trang cũ giữ nguyên. Pull request chỉ dựng và kiểm.

## Sửa trang

| Muốn đổi | Sửa ở |
|---|---|
| Tên nhà phát triển, ngày hiệu lực của chính sách, địa chỉ, đường dẫn Google Play và App Store | `site.config.json` |
| Email liên hệ | Settings, Secrets and variables, Actions, secret `PUBLISHER_EMAIL`, rồi chạy lại workflow Site |
| Lời, đường dẫn, cách ghi ngày của một ngôn ngữ | `src/lang/<mã>.mjs` |
| Khung và bố cục chung | `build.mjs` |
| Kiểu dáng | `src/style.css` |
| Màu, ảnh, video, bảng ngày âm, lời chính sách (`src/policy/`) | lấy từ ứng dụng bằng `npm run sync` |

Để trống `playUrl` hoặc `appStoreUrl` thì trang ghi "Sắp có"; điền vào thì thành nút cài. Riêng Google Play, nút chỉ hiện khi trang của ứng dụng trên đó đã mở; mỗi lần dựng đều kiểm lại. `comingVersion` là phiên bản có tiếng Anh nhưng chưa lên Google Play: trang ghi một dòng báo trước; phiên bản đó mở rồi thì để trống. Email không nằm trong repo vì repo công khai, và trên trang chỉ hiện khi người xem bấm.

## Ảnh riêng cho một ngôn ngữ

Ảnh và video đang dùng chung là của ứng dụng bản tiếng Việt, trang ngôn ngữ khác ghi rõ điều đó. Có ảnh mới thì đặt cùng tên vào thư mục mang mã ngôn ngữ, không sửa gì khác; đủ ảnh của một khối thì lời ghi chú ở khối đó tự mất:

`static/img/en/{lich-nam-1,lich-nam-2,them,chi-tiet,video}.webp`, `static/img/en/anh-bia.png` (ảnh khi chia sẻ đường dẫn), `static/video/en/gioi-thieu.mp4`.

## Thêm một ngôn ngữ

1. Chép `src/lang/en.mjs` thành `src/lang/<mã>.mjs`; sửa `code`, `name` (tên ngôn ngữ bằng chính nó), `ogLocale`, `path`, `pages` (tên đường dẫn), cách ghi ngày trong `calendar` và `policyDate`, rồi dịch lời. Hàm `calendar` được chép nguyên vào script của trang nên không được dùng gì ở ngoài nó.
2. Thêm mã vào `LANGUAGES` trong `src/lang/index.mjs`.
3. Ứng dụng phải có `privacyPolicyIn('<mã>')`; chạy `npm run sync` để có `src/policy/<mã>.html`.
4. `npm run release`.

Menu ngôn ngữ, `hreflang`, sitemap, trang 404 và các phép kiểm tự nhận ngôn ngữ mới. Thiếu hoặc thừa lời so với `vi.mjs` thì `npm run build` dừng và nói rõ khóa nào. `X_DEFAULT` trong `src/lang/index.mjs` là ngôn ngữ cho người đọc không thuộc ngôn ngữ nào ở trên.

## Chạy trên máy

Cần Node 24 trở lên và Chrome.

```bash
npm run build     # dựng dist/
npm run preview   # xem thử ở http://127.0.0.1:4173/nho-ngay-gio/ (mở file:// không vào được thư mục)
npm test          # dựng, kiểm liên kết, kiểm bằng Chrome ở nhiều cỡ màn hình
npm run release   # như trên, và báo lỗi nếu còn thiếu tên, email, ngày hiệu lực
```

`npm run sync` cần mã ứng dụng, `cwebp`, `ffmpeg`, và file `site.local.json` (git bỏ qua): `{ "email": "...", "app": "đường dẫn tới ứng dụng" }`. Có mã ứng dụng thì `npm run check` còn so từng ngày trên trang với cách tính của ứng dụng.

## Phông chữ

Be Vietnam Pro và Noto Serif, SIL Open Font License 1.1, xem `static/fonts/`.
