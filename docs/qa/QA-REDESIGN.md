# QA redesign — 04/12/2026

## Kết quả production

Kiểm thử Chrome web trên https://lifequest-weekly-studio.darkislet64.chatgpt.site/ với một tài khoản giả riêng. Các luồng đã thử đạt; đây là kiểm thử kỹ thuật, không phải xác nhận hiệu quả với người dùng thật.

- Đăng ký và onboarding local; đăng xuất/đăng nhập local và production đọc lại dữ liệu cùng tài khoản. Production v3 đăng nhập lại thành công.
- Hai quest giả có mô tả kế hoạch: `Ôn tiếng Anh` hạn hôm nay, `Đi bộ thư giãn` hạn hôm qua. Hero hiển thị tên, mô tả, hạn và nhắc gần cuối ngày. Hoàn thành quest đầu từ Home hiện **đúng hạn**, 60 EXP/25 vàng; hoàn thành quest trễ qua bộ lọc hiện **sau hạn**, 60 EXP/25 vàng. Đăng xuất/đăng nhập và lọc Đã xong giữ hai trạng thái.
- Journal local: số lọc 7 đến hạn, 1 quá hạn phù hợp bộ dữ liệu; lọc, tìm theo tên và mở chi tiết có mô tả hoạt động.
- Đích đến tuần: lưu, sửa và reload giữ nội dung; production đọc cùng nội dung sau đăng nhập lại. Giới hạn input 120 ký tự. Mô phỏng offline khi lưu hiển thị `Chưa lưu được. Hãy thử lại.`, giữ bản nhập; bật mạng và lưu lại thành công. Xóa nội dung, lưu và reload trở về trạng thái đặt đích đến.
- Home VI/EN hiển thị bản dịch; lịch tuần có T2–CN / Mon–Sun. Trên local 320, 375 và 1440 không tràn ngang toàn trang. Quest giả `Đọc sách 15 phút` được tạo sau kiểm thử và để mở cho demo.

Ảnh production [Journal mobile](journal-mobile.png) chụp trước khi hoàn thành hai quest. [Home desktop](home-desktop.png) và [Home mobile](home-mobile.png) chụp sau kiểm thử với quest demo mới và mục tiêu đã tải; dữ liệu chỉ là dữ liệu giả.

Ba lượt reload Home đã đăng nhập đến khi hero visible: 1440×900 **5.343 ms**, 375×812 **4.831 ms**, 320×812 **4.840 ms**; tọa độ y lần lượt 161, 161 và 220 px, nằm trong màn đầu. Đây là thời gian máy đo qua Playwright, phụ thuộc mạng/cache, không phải thời gian người thật nhận diện; chưa có thử nghiệm người dùng để kết luận mục tiêu ≤10 giây hay cải thiện ≥20%.

## Hồi quy và giới hạn

- Kiểm tra bổ sung khi đổi phiên bản Sites có hai lượt trình duyệt mới chờ form quá 45 giây. Chưa xác định được nguyên nhân. Sau khi phiên bản 3 ổn định, bốn phiên Chrome mới liên tiếp tải form trong 2,57–5,43 giây, đổi VI/EN được cả hai chiều. Các thời gian này đo màn đăng nhập, khác với ba lần đo Home đã đăng nhập ở trên.

- Bản local trước đó lộ khóa dịch `homeVisual.*` và cắt tên thứ ở 320 px; bản build mới đã hiển thị từ ngữ và viết tắt ngày đúng.
- Lần onboarding local đầu báo không chuẩn bị được hồ sơ; thử lại thành công. Chưa xác định được nguyên nhân; không khẳng định đã sửa. Lần đầu xuất bản trước redesign có lỗi font, bản tiếp theo đã khắc phục.
- Một lần thao tác QA tự điều hướng trước khi lưu quest kết thúc khiến quest không xuất hiện; khi đợi giao diện tự chuyển sau lưu, lưu thành công. Chờ giao dịch hoàn tất khi demo.
- Nhóm triển khai báo export JS bundles Android và iOS thành công; chưa chạy trên thiết bị native. Chưa kiểm thử đầy đủ các biên recurrence, hai thiết bị đồng thời hoặc bảo mật/RLS độc lập.

## Điểm nội bộ theo rubric

| Mục | Điểm sơ bộ | Cơ sở và giới hạn |
| --- | ---: | --- |
| Kỹ thuật | 33/40 | MVP web tích hợp, hoàn thành đúng hạn/trễ và relogin, mục tiêu có thử lỗi mạng; chưa kiểm thử native thực và bảo mật độc lập. |
| Kinh doanh | 20/30 | DE_01 có Lean Canvas, phân khúc, chi phí và hòa vốn; phần lớn giả định, chưa có bằng chứng trả tiền hoặc ba người dùng thử. |
| Truyền thông | 14/20 | Có thông điệp, kênh, 30 ngày và CAC giả định; chưa có số liệu kênh thực tế. |
| Trình bày | Chưa chấm /10 | Chưa quan sát bài thuyết trình và hỏi đáp. |

Ba mục đã chấm là 67/90, không suy thành điểm chính thức /100. Rubric thiết kế phụ: ưu tiên 9/10, chi phí công sức và thao tác để hoàn thành 7/10, phục hồi 8/10, kế hoạch đo 9/10 = **33/40 (82,5/100)**; điểm này không chứng minh hiệu quả. Số kinh doanh và mục tiêu là giả định hay số tham khảo của đề, không phải kết quả thực tế.
