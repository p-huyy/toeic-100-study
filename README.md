# TOEIC 100 – BIG STEP TOEIC 1

Website tĩnh để ôn 100 câu, chia thành 3 phần.

- `index.html`: trang chọn chế độ luyện, sau đó chọn Part.
- `part5.html`: Part 5, câu 101–140 (40 câu).
- `part6.html`: Part 6, câu 141–152 (12 câu).
- `part7.html`: Part 7, câu 153–200 (48 câu).

Các trang Part nạp đề gốc từ thư mục `content/`. Chép cả thư mục này và hai file JavaScript khi triển khai. Các trang Part giữ nguyên câu hỏi, đáp án, hình minh họa, giải thích từ file HTML nguồn. Tiến độ được lưu riêng theo chế độ. Hình được nhúng trực tiếp trong HTML, không cần thư mục assets.

- **Vượt ải:** Sai một câu thì quay lại đầu Part.
- **Luyện tiếp:** Xem đáp án đúng và lời giải khi sai, rồi bấm **Câu tiếp**. Cuối Part có tổng số câu đúng và sai.

## Deploy trên Render

1. Đưa toàn bộ file và thư mục của dự án lên một GitHub repository, giữ nguyên cấu trúc.
2. Trên Render, chọn **New → Static Site** và kết nối repository đó.
3. Branch: `main`.
4. Build Command: để trống.
5. Publish Directory: `.`
6. Chọn **Create Static Site**.

Không cần Node, npm hoặc lệnh build.
