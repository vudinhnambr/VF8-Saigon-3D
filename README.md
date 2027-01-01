# VF8 Sài Gòn 3D

Game lái taxi điện trong khung cảnh Sài Gòn về đêm, dựng bằng Three.js. Mô hình xe và tuyến đường được mô phỏng cho trò chơi.

## Cách chơi

- Trên điện thoại, xoay ngang màn hình, chạm **Nhận cuốc** và giữ **Ga**. Dừng trong vùng xanh sát lề phải để đón hoặc trả khách.
- Giữ **Lùi** khi cần lùi xe. Nút **Góc nhìn** đổi camera. Có thể chọn đồ họa **Mượt** trong menu tạm dừng.
- Trên máy tính, dùng phím mũi tên hoặc WASD để lái, R để lùi, C đổi góc nhìn, F toàn màn hình, P tạm dừng, Enter nhận cuốc.

## Chạy trên máy

Chạy `python -m http.server 8000` trong thư mục dự án và mở http://localhost:8000 với trình duyệt hỗ trợ WebGL. Để đóng gói thành một tệp HTML ngoại tuyến, chạy `python build.py`.

Tệp LICENSE chứa giấy phép MIT của thư viện Three.js đi kèm.
