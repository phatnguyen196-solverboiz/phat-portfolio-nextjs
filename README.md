# Portfolio của Phát · Next.js

Website cá nhân nhiều trang bằng Next.js App Router, React, TypeScript và Tailwind CSS. Nội dung dự án bắt đầu từ portfolio JavaScript gốc của Phát. Hình ảnh minh họa thay cho ảnh chụp dự án khi chưa có tư liệu để công khai.

[Website trên Vercel](https://phat-portfolio-nextjs.vercel.app/) · [Repo JavaScript ban đầu](https://github.com/phatnguyen196-solverboiz/javascript-projects)

## Chạy trên máy

Dùng Node.js 24 và npm.

```bash
npm ci
npm run dev
```

Mở `http://localhost:3000`. Để kiểm tra bản production, chạy lần lượt:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

Để chạy kiểm thử trình duyệt sau khi build, dùng `npx playwright install chromium` một lần rồi chạy `npm run test:e2e`. Playwright tự mở và đóng server production trên cổng 4175. Workflow CI chạy lint, TypeScript, unit test, build và kiểm thử Chromium trên các pull request và các lần push vào `main`.

## Sơ đồ route

```text
/                       Giới thiệu ngắn, dự án nổi bật, liên hệ
├── /about              Tiểu sử, kỹ năng, liên hệ
└── /projects           Danh sách có tìm kiếm và lọc
    └── /projects/[slug] Bài chi tiết riêng cho từng dự án
```

`app/layout.tsx` đặt ngôn ngữ, metadata, điều hướng và footer. Trang chủ, Giới thiệu và các slug có sẵn được tạo khi build. `/projects` đọc `searchParams` phía server để đường dẫn `/projects?tag=web` hoặc `/projects?q=nhiet+do` có thể mở, tải lại và chia sẻ. Bài chi tiết dùng `generateStaticParams`, `generateMetadata`, `next/image` và trả HTTP 404 cho slug không tồn tại. JavaScript phía trình duyệt dành cho các hành vi Next.js như điều hướng và nút đổi theme. Button và Card được lưu trong `components/ui/` theo cấu trúc shadcn/ui, với Radix Slot và CSS riêng của portfolio. `app/robots.ts` và `app/sitemap.ts` khai báo các URL công khai cho công cụ tìm kiếm.

## Cập nhật nội dung

Font Geist được phục vụ từ chính website, gồm bộ ký tự tiếng Việt. Có thể đổi màu sáng/tối trong `app/site.css`. Tìm kiếm hỗ trợ tiếng Việt không dấu. Khi người xem mở một bài từ danh mục, nút quay lại khôi phục tag và từ khóa trong URL. Mỗi bài có mục lục dẫn tới từng phần và gợi ý dự án dựa trên tag chung.

Danh sách tag được tạo từ dữ liệu dự án. Con số bên mỗi tag cho biết có bao nhiêu dự án khớp từ khóa nếu chọn tag đó. Khi tắt JavaScript, biểu mẫu tìm kiếm gửi GET tới server, các liên kết lọc vẫn mở được và giao diện tự dùng bảng màu của thiết bị.

Sửa tên, tiểu sử, liên hệ, kỹ năng và danh mục trong `lib/content.ts`. Mỗi dự án có `slug` duy nhất và các mục nội dung trong `sections`. Đặt `featured: true` để hiện dự án ở trang chủ. Hình minh họa nằm trong `public/images/`. Dùng nội dung, ảnh và liên kết bạn có thể công khai khi deploy.

## Deploy Vercel

1. Trong Vercel, chọn **Add New → Project** rồi import repo `phatnguyen196-solverboiz/phat-portfolio-nextjs` từ tài khoản GitHub của Phát.
2. Giữ **Framework Preset** là **Next.js** và để **Root Directory**, **Build Command** và **Output Directory** theo mặc định.
3. Chọn **Deploy**. Website dùng được với tên miền Vercel của dự án mà không cần thêm biến môi trường. Nếu dùng tên miền tùy chỉnh, thêm `NEXT_PUBLIC_SITE_URL` với URL chính thức để link canonical và ảnh chia sẻ trỏ đúng tên miền rồi deploy lại.

[Hướng dẫn Next.js trên Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs)

## Kiểm tra nhanh trên production

- Mở **View Source** ở `/` và kiểm tra tên Phát trong HTML ban đầu.
- Mở `/projects?tag=web`, kiểm tra kết quả và nút Back sau khi chọn tag khác.
- Tìm `nhiet do` và kiểm tra tìm thấy *Dashboard nhiệt độ*. Tìm một cụm không có kết quả và kiểm tra nút xóa bộ lọc.
- Mở một bài dự án rồi kiểm tra tiêu đề tab và thẻ `og:image`. Mở `/projects/khong-ton-tai` và xem **Network** để xác nhận HTTP 404.
- Đổi theme rồi tải lại. Kiểm tra thanh điều hướng, tìm kiếm và các link bằng bàn phím trên giao diện sáng lẫn tối.
- Nếu dùng bài này để nộp, chạy Lighthouse trên URL production và ghi lại điểm SEO, Accessibility. Mục tiêu của BT4 là ít nhất 90 điểm cho từng mục.
