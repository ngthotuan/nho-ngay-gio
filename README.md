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

## Quản lý phiên bản

Ứng dụng (từ 1.5.0) đọc file [`app-version.json`](app-version.json) ở địa chỉ <https://ngthotuan.github.io/nho-ngay-gio/app-version.json> để biết có cần báo người dùng cập nhật không. Người dùng bản 1.4.0 trở về trước không đọc file này.

**Thứ tự bắt buộc: bản mới đã hiện trên Google Play rồi mới đổi file.** Đổi sớm thì người dùng bị nhắc hoặc bị chặn mà chưa có gì để cập nhật. Phát hành dần theo phần trăm thì chờ đủ 100%, rồi chờ thêm vài giờ.

### Sửa file nào

Chỉ sửa `app-version.json`. Sửa ngay trên GitHub được: mở file, bấm hình cây bút, sửa, bấm **Commit changes** vào nhánh `main`. Sau đó mở tab **Actions** và đợi lượt **Site** chạy xong:

- Dấu xanh: đã đăng.
- Dấu đỏ: chưa đăng, file cũ trên web giữ nguyên. Mở lượt đó, xem bước `npm run check`; lỗi ghi rõ dòng nào sai.

Mỗi dòng trong `releases` là một phiên bản, xếp từ cũ đến mới. `android` và `ios` tách riêng. Cứ thêm dòng mới ở cuối, giữ lại các dòng cũ.

### Ba mức của `update`

| Mức | Người đang dùng bản cũ hơn sẽ thấy |
|---|---|
| `none` | Không nhắc gì |
| `remind` | Lời nhắc ở màn chính, mỗi lần mở ứng dụng; bấm "Để sau" thì dùng tiếp trong lần đó |
| `force` | Màn cập nhật hiện đầu tiên; phải cập nhật mới vào được ứng dụng |

Không nhắc:

```json
{ "version": "1.6.0", "update": "none" }
```

Nhắc, kèm lời ghi chú:

```json
{ "version": "1.6.0", "update": "remind", "note": { "vi": "Thêm lịch in khổ lớn.", "en": "Adds a large printable calendar." } }
```

Buộc cập nhật (chỉ dùng khi thật cần, ví dụ bản cũ tính sai ngày). Ai không cập nhật được (máy hết chỗ, không vào được Google Play) thì không mở được ứng dụng, kể cả để xem danh sách, cho tới khi bạn rút lại:

```json
{ "version": "1.6.1", "update": "force", "note": { "vi": "Sửa lỗi quan trọng, xin cập nhật.", "en": "An important fix. Please update." } }
```

Giữa các dòng phải có dấu phẩy, dòng cuối thì không.

Ứng dụng xét **mọi bản mới hơn bản đang dùng** và lấy mức mạnh nhất. Ví dụ 1.6.0 là `force`, 1.7.0 là `none`: máy đang ở 1.5.0 vẫn bị buộc cập nhật.

`note` không bắt buộc; đã ghi thì đủ cả `vi` và `en`, mỗi bên tối đa 200 ký tự, chỉ là chữ thường. Ứng dụng hiện lời của bản mới nhất có `note`.

### Rút lại

Đổi mức của dòng đó thành `none` (hoặc xóa dòng, nhớ xóa dấu phẩy thừa), rồi commit như trên.

### Khi nào có hiệu lực

GitHub đăng trong vài phút và có thể giữ bản cũ thêm khoảng 10 phút. Ứng dụng đọc file khi mở, và khi quay lại nếu lần đọc trước đã quá 30 phút. Người đang bị chặn nhầm chỉ cần đóng hẳn rồi mở lại ứng dụng. Máy không có mạng thì không bị buộc. iPhone chưa có địa chỉ App Store trong ứng dụng nên hiện chưa nhắc, chưa buộc.

## Tự động

Mỗi lần đẩy lên `main`, GitHub Actions dựng trang, kiểm rồi đăng lên GitHub Pages. Kiểm không đạt thì không đăng, trang cũ giữ nguyên. Pull request chỉ dựng và kiểm.

## Sửa trang

| Muốn đổi | Sửa ở |
|---|---|
| Tên nhà phát triển, ngày hiệu lực của chính sách, địa chỉ, đường dẫn Google Play và App Store | `site.config.json` |
| Email liên hệ | Settings, Secrets and variables, Actions, secret `PUBLISHER_EMAIL`, rồi chạy lại workflow Site |
| Lời, đường dẫn, cách ghi ngày của một ngôn ngữ | `src/lang/<mã>.mjs` |
| Khung và bố cục chung | `build.mjs` |
| Nhắc hoặc buộc cập nhật ứng dụng | `app-version.json`, xem mục Quản lý phiên bản |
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
