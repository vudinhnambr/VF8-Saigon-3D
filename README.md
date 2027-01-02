# VF 8 • Sài Gòn Taxi

[Chơi trên trình duyệt](https://vudinhnambr.github.io/VF8-Saigon-3D/?v=saigon3) · [Sơ đồ UI, bảng màu và cách tích hợp](UI.md)

Game lái taxi điện 3D dùng Three.js và HTML5. Mạng đường 16 giao lộ, 6 công trình và các khoản tiền đều được mô phỏng. Khoảng cách, vị trí, thông số xe và mức phạt chỉ dùng trong trò chơi.

## Đón khách và nhường đường

- **Còi** dùng nút hình loa, phím H hoặc nhấn cần trái. Xe phía trước trên cùng đoạn đường, trong phạm vi 55 m, sẽ tìm khoảng trống ở làn bên cạnh. Nếu làn đó có xe, chúng thử lại trong 3 giây. Sát ngã tư, chúng giữ làn và tuân theo tín hiệu. Tắt tiếng xe vẫn dùng được tính năng này.
- **Đón khách** bắt đầu sau khi dừng trong vùng đón. Tài xế mở cửa trước trái, bước xuống và đi vòng đuôi xe để mở cửa sau bên phải cho khách. Sau khi khách lên xe, tài xế đóng cửa và về ghế lái. Bấm **Bỏ qua**, Enter hoặc nút A trên tay cầm để đi tiếp ngay.
- **Mức phạt trong game** là 500.000 ₫ cho một lượt tiến qua vạch đỏ. Khoản phạt được trừ ngay cả khi chưa có khách. Số dư có thể âm.
- **Đồ họa** thêm nội thất, kính tối màu, sơn bóng, biển đường, mặt tiền nhà phố, xe máy đỗ, xe đẩy và phản chiếu trên mặt đường. Chọn **Mượt** trong menu tạm dừng để rút ngắn khoảng cách hiển thị các chi tiết nhỏ.

## Bắt đầu

1. Chạm **Sài Gòn** trên màn hình trung tâm để chọn một trong năm chuyến, hoặc nhận ngay đề nghị hiện tại. Thẻ cuốc mới có hiệu lực 10 giây. Chọn **Lái xe** để chạy tự do.
2. Giữ **Ga** rồi dùng ngón khác vuốt trái hoặc phải để chuyển làn. Xoay vô lăng bằng cách kéo theo vành. Dùng hai nút ở cạnh vành để căn xe.
3. Khi đến gần vùng xanh, về làn phải và phanh dừng hẳn. Nếu đi quá, giữ **Lùi** rồi thả để dừng. Đi quá điểm dừng hơn 38 m thì GPS sẽ tìm đường vòng lại.
4. Trước ngã tư, chọn rẽ trái, đi thẳng hoặc rẽ phải. Nút tối biểu thị hướng không có đường. Nếu chưa chọn, xe tự bám tuyến GPS. Bấm lần nữa vào hướng đã chọn để hủy. Vượt vạch khi đèn đỏ bị trừ 500.000 ₫ trong game.
5. Khi đã dừng đúng nơi trả khách, bấm **Hoàn thành chuyến đi** để nhận cước cùng 5.000 ₫ thưởng. Cước bắt đầu từ 20% giá dự kiến và tăng theo quãng đường, tối đa bằng giá trên thẻ.

Chạm biểu tượng màn hình hoặc chạm trực tiếp màn hình trên táp-lô để chỉnh xe. Bảng mở rộng tạm dừng xe. Chọn ngày, đêm, mưa hoặc trời khô sẽ chuyển sang điều khiển thời tiết thủ công. Bật lại chu kỳ tự động trong menu tạm dừng. Âm thanh bắt đầu sau lần chạm hoặc nhấn phím đầu tiên.

## Điều khiển

| Thao tác | Bàn phím | Tay cầm chuẩn Gamepad API |
|---|---|---|
| Ga, phanh, lùi | W, S, R | RT, LT, D-pad xuống |
| Lái trong làn | A / D hoặc mũi tên | Cần trái |
| Chọn trái, thẳng, phải | Q / E / X | LB / D-pad lên / RB |
| Nhận, tiếp tục, hoàn thành | Enter | A |
| Từ chối | Delete | B |
| Bật hoặc đóng tablet | T | X |
| Chọn cuốc trên bản đồ | M và chuột | View, D-pad, A để chọn, B để đóng |
| Đổi góc nhìn | C | Y |
| Còi | H | Nhấn cần trái |
| Tạm dừng | P | Start |
| Đèn pha, gạt mưa, phanh tái sinh | L / G / B | Dùng màn hình |
| Ngày đêm, mưa | Y / U | Dùng màn hình |
| Toàn màn hình | F | Dùng màn hình |

Bố trí phím tay cầm theo chuẩn Xbox. Chạm màn hình một lần nếu trình duyệt chưa cho phát âm thanh. Có thể chọn đồ họa **Mượt** hoặc **Chi tiết**, tắt tiếng xe và tắt GPS giọng Việt riêng trong menu tạm dừng.

## Mã nguồn

Không cần cài thư viện để chạy game. Mở thư mục dự án, chạy `python -m http.server 8000`, rồi mở http://localhost:8000 trong trình duyệt hỗ trợ WebGL. Chạy `python build.py` để ghép toàn bộ mã, hiệu ứng và tiếng nói vào một tệp `VF8-Saigon-3D.html` chơi ngoại tuyến.

Các tệp giao diện chính gồm [index.html](index.html), [ui.css](ui.css) và [ui.js](ui.js). Logic mô phỏng nằm trong [game.js](game.js), [systems.js](systems.js), [map.js](map.js), [vf8.js](vf8.js), [boarding.js](boarding.js) và [details.js](details.js). [voice.js](voice.js) chứa lời nhắc tiếng Việt tạo bằng eSpeak NG. Hiệu ứng âm thanh dùng Web Audio. [LICENSE](LICENSE) đi kèm thư viện Three.js.
