# Giao diện VF 8

[Chơi thử](https://vudinhnambr.github.io/VF8-Saigon-3D/?v=street6) · [Hướng dẫn và phím tắt](README.md)

Màn hình trung tâm dùng HTML5, CSS Grid, SVG và Canvas 2D. Three.js dựng mô hình xe 3D, đường phố và nội thất. Màn hình trong khoang lái dùng CanvasTexture và một vùng chạm định vị qua camera 3D. Chạm vào đó để mở phiên bản lớn có đầy đủ nút. Bản ngang chia hai cột 35% và 65% trong khung 16:9. Bản dọc dưới 561 px xếp hai phần theo chiều dọc, giữ tỉ lệ 16:9 trên táp-lô.

## Tệp nguồn và trách nhiệm

| Tệp | Thành phần |
|---|---|
| [index.html](index.html) | Cây DOM, biểu tượng SVG, nút cảm ứng và hộp thoại |
| [ui.css](ui.css) | Kính mờ, bố cục, màu, chuyển động, vùng chạm theo hướng màn hình |
| [ui.js](ui.js) | Máy tính bảng, bản đồ, HUD, cuốc xe, tính cước, phím tắt và tay cầm |
| [vf8.js](vf8.js) | Hình học VF 8, bánh xe, vô lăng, táp-lô, bề mặt màn hình |
| [map.js](map.js) | Đồ thị đường có hướng, tìm đường, điểm đón trả, công trình và đèn giao thông |
| [game.js](game.js) | Vật lý, vuốt, camera, góc nhìn, phản chiếu và vòng lặp cập nhật |
| [systems.js](systems.js) | Pin, tái sinh, âm xe, còi, mưa, giọng nói, xe NPC, xi-nhan, ngày đêm |
| [boarding.js](boarding.js) | Khớp nhân vật, cửa có bản lề, đường đi và camera đón trả khách và tám mẫu trang phục |
| [breaks.js](breaks.js) | Chi phí, đường đi bộ hai chiều, hoạt cảnh ăn và ngủ, góc nhìn nội thất |
| [details.js](details.js) | Ban công, cây, dây điện, xe máy, biển hiệu và bóng đổ |
| [voice.js](voice.js) | 10 đoạn giọng đọc tiếng Việt được đóng gói sẵn |
| [three.js](three.js) | Thư viện WebGL cục bộ |
| [build.py](build.py) | Tạo bản HTML ngoại tuyến, không cần CDN |

## Phân cấp UI

Các tên có dấu # là ID thực trong HTML. Những nhóm con theo thứ tự bên dưới cũng là điểm kết nối với mã điều khiển.

- **Cảnh 3D** do renderer tạo
  - world chứa các đường, giao lộ, biển báo, taxi khác, xe máy và sáu điểm đón trả, hai quán ăn và hai nhà nghỉ.
  - car chứa thân xe, bánh, đèn lùi và xi-nhan.
  - cabin chứa wheel và dashMount. smallDash cấp hình cho dashMap trên dashMount.
  - #windshield hiển thị nước mưa và cần gạt khi ở góc nhìn người lái.
- **#tablet** nằm trên nền làm mờ #shade
  - **#vehicle** chiếm 35% chiều rộng
    - header hiển thị biểu tượng, VF 8 và phiên bản xe.
    - #carStage chứa #model, ảnh dựng từ mô hình xe bằng camera studio.
    - #gears chọn trạng thái hiển thị P, R, N, D.
    - #battery chứa #percent, #range và #batteryRail.
    - #quick chứa #head, #wiper và #regen.
    - #controls chứa #day và #weather.
  - **#driverApp** chiếm 65% chiều rộng
    - #chartMap hiển thị đường, vị trí và điểm đích. #compass chỉ hướng Bắc.
    - header chứa #routesBtn, #clock, #foodTab, #sleepTab và #driveNow.
    - #tripCard chứa ba nhóm.
      - #tripStatus, #seconds và #stars hiển thị trạng thái, thời gian và đánh giá khách.
      - #tripData chứa #itinerary với #pickup, #dropoff và #cost với #fare, #length.
      - #countdown và #actions điều khiển #decline, #take, #continueTrip và #finish.
- **#driveUI** hiển thị khi lái
  - aside chứa #mapOpen với #mini, #label, #place, #info và #offerOpen.
  - #junction hiển thị #signal và #guide. #turns chứa #turnL, #forward, #turnR.
  - nav chứa #earn với #cash, #screen, #view, #expand và #pause.
  - #needs chứa #food và #sleep. Hai thanh hiển thị mức no và năng lượng của tài xế.
  - #dashHit nằm trên mặt màn hình xe ở góc nhìn thứ nhất.
  - #steer gồm #left, #rim và #right. #pedals gồm #horn, #reverse, #brake và #gas.
  - footer chứa #alerts với #leftLed, #lightLed, #blind, #rightLed. Bên dưới là #gear, #speed và #gauge.
  - #finishQuick dùng chung hàm thanh toán với #finish.
- **Lớp phản hồi và hộp thoại**
  - #restCard hiển thị #restTitle, #restCount, #restFill, #restHint và nút #restSkip trong suốt lần nghỉ.
  - #welcome hiển thị #phase và #skip trong lúc tài xế mở cửa.
  - #toast báo sự kiện và #reward hiển thị tiền sau chuyến.
  - #chart chứa #bigmap, #tripName, #mapHint, #choices, #closeMap.
  - #menu chứa #audio, #voice, #quality, #cycle, #full, #reset, #stats và #resume.

## Bảng màu

| Vai trò | Mã màu | Ứng dụng |
|---|---|---|
| Xanh đen | `#081626E8` | Kính HUD |
| Nền táp-lô | `#081625ED` | Tablet |
| Trắng | `#FFFFFF` | Tên điểm, tốc độ, tiền |
| Ngọc lam | `#00D2B8` | CTA, lộ trình, pin trên 30% |
| Xanh xám | `#AFC3D6` | Nội dung phụ |
| Viền sáng | `#B0D8FF30` | Phân cách trên nền kính |
| Xanh dương | `#42ACFF` | Công suất và đèn pha |
| Xanh lá | `#36EF99` | Thu hồi năng lượng, xi-nhan, đèn xanh |
| Vàng | `#FFC052` | Pin từ 15% đến 30%, điểm mù, điểm trả, đánh giá |
| Đỏ | `#FF556B` | Pin dưới 15% và đèn đỏ |

## Luồng dữ liệu và chuyển động

| state | Màn hình | Điều kiện chuyển |
|---|---|---|
| 0 | Thẻ cuốc mới | Hết 10 giây hoặc từ chối chuyển sang đề nghị khác. Nhận cuốc chuyển sang 1. |
| 1 | Đi đón | Dừng bên phải trong khoảng 9,5 m quanh điểm đón và nhả Lùi. Chuyển sang 2 sau khi khách lên xe hoặc khi bấm Bỏ qua. |
| 2 | Chở khách | Đồng hồ tăng theo quãng đường. Dừng đúng vùng trả để tài xế xuống mở cửa. Chuyển sang 3 khi khách đi tới điểm đích hoặc bấm Bỏ qua. |
| 3 | Chờ xác nhận | Bấm hoàn thành để ghi cước và thưởng một lần, rồi trở về 0 hoặc dẫn đi nghỉ nếu cần. |
| 4 | Đi ăn | Dừng đúng quán trừ 30.000 ₫. Hồi độ no khi trở về xe hoặc bỏ qua. |
| 5 | Đi ngủ | Dừng đúng nhà nghỉ trừ 80.000 ₫. Hồi năng lượng khi trở về xe hoặc bỏ qua. |

- `driveNeeds()` cập nhật khi xe chạy. `needKind()` chọn chỉ số thấp nhất dưới 50%. `guideTo()` tìm điểm dịch vụ theo chiều giao thông, `tickRest()` kiểm tra lại khi kết thúc cảnh qua `finishRest()` rồi chuyển sang 0, 4 hoặc 5. Chỉ trạng thái 0 phát cuốc mới.
- `selectGuest()` thay khách khi tạo đề nghị, giữ nguyên người trong suốt cuốc. `planExit()` nối vị trí thực tế của xe với lối vào công trình, `leaving()` điều khiển bước đi và cửa sảnh.

- `drawMap()` vẽ từ cùng đồ thị với `pathTo()`. `reroute()` ghép hướng đã chọn và tuyến còn lại. `roadTrace()` tính đường cong theo xe. `countdownFace()` lưu các mặt số LED theo pha và số giây của `signal()`. `renderDash()` cập nhật mặt táp-lô khi xe di chuyển. `dashPosition()` chiếu tọa độ vùng chạm theo camera.
- `offerClock()` dùng thời gian thực giữa các khung hình. Mở bản đồ lớn hoặc tạm dừng sẽ dừng đếm. Thẻ mới trượt lên trong 440 ms theo đường cong cubic-bezier(0.18, 0.9, 0.28, 1).
- `ui()` cập nhật tốc độ, đồng hồ cước, pha đèn, xi-nhan và điểm mù. `updateEnergy()` tính mức ga và thu hồi. Vạch xanh dương mở sang phải, vạch xanh lá mở sang trái.
- `advance()` trừ 500.000 ₫ tại vạch đỏ theo chiều tiến và khóa lần phạt trong cùng một lượt đi qua giao lộ. `finish()` chỉ nhận lệnh ở trạng thái 3. Hiệu ứng thưởng kéo dài 2,4 giây.
- `pollGamepad()` đọc tay cầm chuẩn. `shortcut()` điều phối phím tắt. `resetInput()` nhả vô lăng và bàn đạp khi chuyển giao diện hoặc mất tiêu điểm.
- Mức pin, tầm chạy ước tính và đánh giá năm sao là dữ liệu mô phỏng. Ở bản này, tất cả khách có cùng mức đánh giá. Không có kết nối xe thật, tài khoản tài xế hay thanh toán thật.
