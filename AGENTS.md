# Luật dự án

- Đọc tài liệu Next.js đi kèm bản đang cài trong `node_modules/next/dist/docs/` khi thay đổi routing, metadata hoặc rendering.
- Dùng App Router và TypeScript. Ưu tiên Server Components cho nội dung và dữ liệu. Dùng Client Components cho tương tác hoặc API trình duyệt.
- Đọc `params` và `searchParams` theo kiểu Promise trong các trang App Router. Giữ `tag` và `q` trên URL khi thay đổi danh sách dự án.
- Chỉ công khai thông tin Phát đã xác nhận hoặc đang công khai. Ghi rõ hình minh họa khi thay cho ảnh sản phẩm.
- Kiểm tra bằng `npm run lint`, `npm run typecheck` và `npm run build`. Kiểm tra mã 404 bằng HTTP khi thay đổi route chi tiết.
