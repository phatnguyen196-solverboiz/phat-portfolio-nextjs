# Portfolio Next.js · Nguyễn Trọng Phát

Website cá nhân bằng Next.js giới thiệu hồ sơ và các dự án AI ứng dụng, dữ liệu, web và hệ thống nhúng ESP32. Giao diện dùng tiếng Anh.

- [Mở website trên Vercel](https://phat-portfolio-nextjs.vercel.app/)
- [Xem mã nguồn bản React](https://github.com/phatnguyen196-solverboiz/phat-portfolio-react)

![Trang chủ portfolio Next.js](docs/preview.webp)

## Các trang trên bản triển khai

| Trang | Nội dung và cách kiểm tra |
| --- | --- |
| [Trang chủ `/`](https://phat-portfolio-nextjs.vercel.app/) | Hero là một lăng kính SF11 dựng bằng ray tracing 2D (định luật Snell, tán sắc Cauchy, phản xạ toàn phần); rê chuột để đổi góc tới và xem độ lệch, độ tán sắc trực tiếp. Bên dưới là **Featured Projects** và các repo GitHub công khai cập nhật gần đây. Mở **Command palette** bằng `Ctrl+K` hoặc `⌘K` để điều hướng. |
| [About `/about`](https://phat-portfolio-nextjs.vercel.app/about) | Học vấn, kinh nghiệm, kỹ năng, liên hệ và nút **Download AI Engineer CV**. |
| [Projects `/projects`](https://phat-portfolio-nextjs.vercel.app/projects) | Tìm theo từ khóa, lọc theo công nghệ và xem số kết quả của mỗi tag. Biểu mẫu GET dùng được khi tắt JavaScript. |
| [Lọc `tag=web` và tìm `q=clause`](https://phat-portfolio-nextjs.vercel.app/projects?tag=web&q=clause) | Danh mục hiển thị **Clause Atlas**. Mở dự án rồi chọn **Back to projects** để trở về đúng bộ lọc. |
| [Case study Clause Atlas](https://phat-portfolio-nextjs.vercel.app/projects/clause-atlas) | Bài chi tiết có mục lục, liên kết mã nguồn và dự án liên quan. |
| [Lab `/lab`](https://phat-portfolio-nextjs.vercel.app/lab) | **Signal Bench** gồm 3 thiết bị đo: máy phân tích phổ FFT 512 điểm (cửa sổ Hann/Rect, THD, spectrogram), máy phân tích mạch RLC nối tiếp (Bode biên độ và pha, dải −3 dB, đáp ứng bước) và không gian pha của con lắc tắt dần có cưỡng bức (RK4, điểm Poincaré). |
| [Slug không tồn tại](https://phat-portfolio-nextjs.vercel.app/projects/unknown-slug-test) | Dùng thẻ **Network** để kiểm tra HTTP 404. Nút **View Projects** dẫn về danh mục. |

## Công nghệ và cách dựng trang

- Next.js 16.4 App Router, React 19, TypeScript 5.9 và Tailwind CSS 4. Danh mục đọc `searchParams` trên server. Bài dự án được tạo sẵn bằng `generateStaticParams` và có metadata riêng qua `generateMetadata`.
- Trang chủ lấy các repo công khai từ GitHub API phía server, đặt `revalidate` 3.600 giây và hiển thị liên kết GitHub khi API không trả dữ liệu.
- Client Components xử lý tìm kiếm khi điều hướng, giữ bộ lọc khi quay lại danh mục, đổi theme, mở bảng lệnh, vẽ lăng kính ở hero và chạy các thiết bị trong Lab. Button và Card được lưu trong `components/ui/` theo cấu trúc shadcn/ui. Hình minh họa dùng `next/image`.
- Hero và Lab vẽ bằng Canvas 2D, không thêm thư viện. Canvas tự dừng khi ra khỏi màn hình hoặc khi tab bị ẩn, và chỉ vẽ một khung tĩnh khi bật `prefers-reduced-motion`. Phần toán nằm riêng trong `lib/optics.ts` và `lib/signal.ts` để kiểm thử bằng Node.

## Chạy trên máy

Yêu cầu Node.js 24 và npm.

```bash
npm ci
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000). Để xem bản production trên máy, chạy `npm run build` rồi `npm start`.

## Kiểm thử và CI

```bash
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Unit test chạy bằng Node.js Test Runner để kiểm tra chuẩn hóa từ khóa, lọc danh mục và URL, cùng phần toán của hero và Lab: định luật Snell, phản xạ toàn phần, độ lệch cực tiểu của lăng kính, định lý Parseval của FFT, THD, tần số cộng hưởng và hệ số Q của mạch RLC, và độ bảo toàn năng lượng của RK4. Playwright tự mở và đóng bản production trên cổng `4175`. Bộ kiểm thử trình duyệt bao gồm giữ bộ lọc khi xem chi tiết, tìm kiếm trên mạng chậm, thao tác bàn phím, form khi tắt JavaScript, theme và HTTP 404.

GitHub Actions chạy lint, kiểm tra kiểu, unit test, build và kiểm thử Chromium khi mở pull request hoặc push vào `main`.

## Cấu trúc mã nguồn

| Đường dẫn | Vai trò |
| --- | --- |
| `app/` | Layout, các trang About, Projects, Lab, trang 404, sitemap và robots. |
| `components/` | Điều hướng, thẻ dự án, bộ lọc, bảng lệnh, theme, GitHub, lăng kính hero (`prism-hero.tsx`) và các thiết bị Lab (`components/lab/`). |
| `lib/content.ts` | Hồ sơ, kỹ năng, thông tin liên hệ và dữ liệu dự án. `featured: true` đưa dự án lên trang chủ. |
| `lib/optics.ts`, `lib/signal.ts` | Quang hình (Snell, Cauchy, dò tia) và xử lý tín hiệu, mạch RLC, con lắc có cưỡng bức. |
| `lib/project-filters.ts`, `lib/project-search.ts` | Tìm kiếm không dấu, đếm kết quả theo tag và chuẩn hóa URL. |
| `public/` | Hình minh họa, favicon và CV dạng PDF. |
| `tests/`, `.github/workflows/ci.yml` | Unit test, kiểm thử trình duyệt và cấu hình CI. |

## Triển khai

Import repo vào Vercel với preset **Next.js** và giữ mặc định cho thư mục gốc và lệnh build. Khi dùng tên miền riêng, đặt `NEXT_PUBLIC_SITE_URL` thành URL chính thức để canonical, sitemap và metadata chia sẻ dùng đúng tên miền.
