# Đề 01 — Handoff cho QA và triển khai

## Từ bản gốc đến bản phát hành

Trong phiên QA với hai nhiệm vụ giả, vị trí dọc của nhiệm vụ đến hạn ở bản gốc là 1.118 px trên desktop 1440 × 900 và 1.392 px trên điện thoại 375 × 812. Người chơi phải cuộn qua hồ sơ và bảng thống kê để thấy việc cụ thể. Bản phát hành đưa tên việc, hạn và hành động hoàn thành vào màn hình đầu. Hai ảnh dưới đây minh họa thứ tự nội dung trên cùng kích thước màn hình, với hai tài khoản thử và hai ngôn ngữ khác nhau. [Nhật ký kiểm thử production](../qa/QA-REDESIGN.md)

| Bản gốc | Bản phát hành |
| --- | --- |
| <img src="../qa/baseline-mobile.png" width="245" alt="Trang chủ cũ mở bằng hồ sơ và thống kê"> | <img src="../qa/home-mobile.png" width="245" alt="Trang chủ mới mở bằng một nhiệm vụ đến hạn cùng hành động"> |

Ở vòng prototype, QA yêu cầu sửa hàng nhiệm vụ bị ép ngang ở 375 px, nhãn “hôm nay” dùng sai cho việc khác ngày và trạng thái lưu khi mới có dữ liệu minh họa. Sau vòng sửa, QA thử lại ở 320, 375 và 1.440 px, cả hai ngôn ngữ, thao tác bàn phím và luồng hoàn thành sau hạn. Phần bên dưới ghi lại thiết kế ban đầu để đối chiếu với bản chạy thật.

## Bản mẫu tương tác

Mở `index.html` bằng trình duyệt; đổi kích thước cửa sổ để xem web/mobile. Đây là bản mẫu độc lập, dữ liệu tĩnh, không gọi Supabase. Nút hoàn thành mô phỏng kết quả ngay; các điểm đến ngoài Home/Quests và tạo quest bị vô hiệu có chủ đích. Làm mới trang hoặc nút đặt lại trả dữ liệu mẫu. Font Be Vietnam Pro tải qua Google Fonts, có fallback sans-serif khi offline.

Bản mẫu dùng đồng hồ cố định 04/12/2026 (thứ Sáu): quest đầu có hạn hôm đó, quest đi bộ hạn 03/12 và quest đọc sách hạn 06/12 (Chủ nhật). Nhãn, lời nhắc và bộ lọc tính từ ngày này, không phản ánh ngày hiện tại. Ở 375px và 320px, hàng nhiệm vụ xếp thông tin, trạng thái và hành động thành các dòng riêng. Khi đóng hộp thoại bằng nút hoặc Escape, focus trở về hàng quest nếu còn hiển thị, hoặc điều khiển điều hướng gần nhất. Trạng thái đúng hạn/trễ được giữ trong phiên mẫu, không lưu bền vững.

## Phân cấp và luồng

- Home: một quest ưu tiên ở vùng đầu, kèm nhãn hạn, nút hành động và lời nhắc in-app; ngay dưới là danh sách các quest cần chú ý gồm cả quest quá hạn. Quests: bộ lọc Tất cả / Sắp hết hạn / Đã trễ / Hoàn thành; nhãn có chữ và màu. Trên mobile nội dung ưu tiên đứng trước thông tin nhân vật.
- Đề xuất xếp hạng: quest còn hạn gần nhất trước; nếu không còn quest chưa trễ thì chọn quest trễ gần nhất. Danh sách vẫn hiển thị các quest trễ. Chỉ tính quest đang active, chưa archived, occurrence hiện tại chưa hoàn thành và có due date. Sắp hết hạn là từ hôm nay đến hết tuần địa phương; đã trễ là trước hôm nay. Quest không có hạn không bị coi là trễ.
- Dữ liệu hiện tại `dueOn` chỉ là ngày YYYY-MM-DD, vì vậy hạn và phân loại dựa theo ngày địa phương: hoàn thành trong ngày hạn vẫn đúng hạn, sau ngày hạn là trễ. Không giả định giờ hạn hay gửi push. Lời nhắc in-app xuất hiện khi mở Home với quest còn hạn trong tuần; không cần người dùng nhập thêm thông tin.
- Quest trễ vẫn có hành động tiếp tục, cho phép hoàn thành theo quy tắc hiện hữu. Nếu có quest con bắt buộc chưa xong hoặc quest không còn đủ điều kiện, điều hướng sang chi tiết và giải thích lý do thay vì trao thưởng. Không tự sửa hạn, recurrence, EXP hay gold.
- Popup hiển thị đúng hạn / sau hạn và EXP cơ bản, bonus kỹ năng nếu có, tổng EXP, gold thực sự từ kết quả transaction. Mẫu dùng Normal 60 EXP / 25 gold và Easy 30 EXP / 12 gold, không có bonus. Số thực tế phải lấy từ completion được lưu, không suy ra ở UI. Không thay đổi công thức thưởng.

## Trạng thái cần triển khai và QA

1. Đang tải: skeleton vùng ưu tiên và danh sách; không hiển thị số giả. Rỗng: thông báo không có quest cần chú ý và lối tới tạo quest. Có hạn gần, có quest trễ, cả hai và không có hạn đều phải kiểm tra trên Home lẫn Quests.
2. Khi bấm hoàn thành: trạng thái đang lưu, khóa thao tác lặp; sau transaction thành công mới mở popup và cập nhật list. Nếu thất bại, giữ quest, hiện lỗi và thử lại; không báo thưởng. Nếu mất mạng, báo chưa đồng bộ, không báo đã lưu. Đồng bộ thành công mới hiện đã lưu.
3. Lưu trạng thái hoàn thành, thời điểm và phân loại với dữ liệu tài khoản Supabase; đăng xuất và đăng nhập cùng tài khoản kiểm tra lại. Áp dụng repository/command pattern hiện có và transaction/idempotency hiện hữu. Đồng bộ là yêu cầu sản phẩm, chưa được bản mẫu chứng minh.
4. Kiểm thử ngày địa phương quanh nửa đêm, ngày chuyển tuần, dueOn rỗng, một lần và recurring occurrence, đổi hạn sau hoàn thành, required subquest, hoàn thành lặp, lỗi mạng, hai thiết bị, và VI/EN. Bảo đảm accessibility label, focus modal, target 44px và không dùng màu làm tín hiệu duy nhất.
5. Thuật ngữ ngày/tuần phải được dịch theo locale; thứ tự lọc, các bộ lọc hiện tại và đường vào quest detail/board/create phải giữ khi tích hợp. Mẫu chỉ minh họa lát cắt mới, không thay thế toàn bộ chức năng nhật ký hiện tại.

## Đo hiệu quả

- Chỉ số chính: số occurrence/quest có hạn trong tuần hoàn thành đúng hạn chia cho tổng occurrence/quest có hạn trong cùng tuần, phân theo cohort; chỉ chốt sau khi tuần kết thúc. So sánh với baseline không nhắc, mục tiêu đề bài ≥20% cao hơn tương đối, kèm cỡ mẫu và khoảng tin cậy; không khẳng định tác động từ bản mẫu.
- Đo thời gian từ mở Home/Quests đến khi người dùng nhận diện đúng một quest sắp hạn hoặc trễ bằng kiểm thử có người dùng; báo median, p90 và tỷ lệ hoàn tất ≤10 giây. Ghi sự kiện màn hình sẵn sàng, trạng thái nhắc được hiển thị, mở chi tiết, hoàn thành và thời điểm/hạn từ dữ liệu thực; tránh ghi nội dung quest cá nhân vào analytics.
- Theo dõi số lần nhắc hiển thị, tỷ lệ mở quest, hoàn thành đúng hạn/trễ và lỗi lưu. Trong 3,5 ngày, báo giả thuyết, cách lấy mẫu, kết quả và giới hạn; không đưa ra con số chưa đo.
