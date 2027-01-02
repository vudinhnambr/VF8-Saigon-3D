# VF8 Sài Gòn 3D

Game lái taxi điện trong khung cảnh Sài Gòn về đêm, dựng bằng Three.js. Mô hình xe và tuyến đường được mô phỏng cho trò chơi.

[Chơi trên trình duyệt](https://vudinhnambr.github.io/VF8-Saigon-3D/?v=swipe1)

## Bản đồ Sài Gòn

Tuyến đường vòng dài 2.592 m trong game đi qua Bến Thành, Nguyễn Huệ, Nhà hát Thành phố, Bến Bạch Đằng, Landmark 81 và Bùi Viện. Vị trí trên tuyến cố định, khoảng cách và cảnh quan được thu gọn cho trò chơi.

Chạm **Bản đồ** hoặc nhấn **M** trước khi nhận cuốc để chọn chuyến và đưa xe đến gần điểm đón. Thử **Bạch Đằng → Landmark 81** để đến tháp sau 493 m từ bến tàu. Khi đang chở khách, mở bản đồ để xem vị trí xe và quãng đường còn lại.

## Cách chơi

- Trên điện thoại, xoay ngang màn hình, chạm **Nhận cuốc** và giữ **Ga**. Dừng trong vùng xanh sát lề phải để đón hoặc trả khách.
- Khi giữ **Ga**, dùng ngón tay khác vuốt ngang trên phần đường bên trái hoặc bên phải màn hình. Vuốt sang trái để vào làn trái, vuốt sang phải để về làn sát lề. Chỉ cần vuốt một lần rồi thả tay. Nhấn **‹** hoặc **›** để tự chỉnh vị trí xe.
- Giữ **Lùi** khi cần lùi xe. Nút **Góc nhìn** đổi camera. Có thể chọn đồ họa **Mượt** trong menu tạm dừng.
- Trên máy tính, dùng phím mũi tên hoặc WASD để lái, R để lùi, C đổi góc nhìn, F toàn màn hình, P tạm dừng, Enter nhận cuốc.

## Chạy trên máy

Chạy `python -m http.server 8000` trong thư mục dự án và mở http://localhost:8000 với trình duyệt hỗ trợ WebGL. Để đóng gói thành một tệp HTML ngoại tuyến, chạy `python build.py`.

Tệp LICENSE chứa giấy phép MIT của thư viện Three.js đi kèm.
