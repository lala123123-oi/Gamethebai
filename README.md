# Tàn Lửa

Game thẻ tướng đánh theo lượt, màn hình dọc, làm bằng Phaser 3 và Vite. Tên, tướng, tranh và cốt truyện đều là của riêng game.

## Chạy game

Bấm đúp `chay-game.bat`, hoặc gõ `npm run dev` rồi mở http://localhost:5180.
Kiểm tra luật và độ khó các ải: `npm test`.

## Đưa lên điện thoại

Cách nhanh nhất: tải [TanLua.apk](TanLua.apk) về máy Android rồi bấm cài.

App tự cập nhật: `npm run capnhat` ghi bản mới đã ký vào thư mục `gamethebai-capnhat` nằm cạnh `tan-lua`. Đẩy thư mục đó lên kho công khai [gamethebai-capnhat](https://github.com/wangbao304/gamethebai-capnhat) là các máy tự tải khi mở game. Chỉ cần làm lại app (`npm run apk`) khi sửa phần trong `android/java`. Thử phần này: `node tools/thu-cap-nhat.mjs`.

`npm run build` gói cả game vào một file `dist/index.html` (khoảng 2,5 MB, không cần mạng). Đăng file đó lên web, hoặc chép sang điện thoại Android rồi mở bằng Chrome. Tiến trình chơi lưu riêng trên từng máy.

`npm run apk` làm app Android `TanLua.apk` (cần JDK và Android SDK, mặc định ở `D:/Android/Sdk`). Giữ kỹ `android/tanlua.keystore` và `android/khoa.txt`: mất hai file này thì bản mới không cài đè lên bản cũ được, phải gỡ app và mất tiến trình.

## Tranh của tướng

Mỗi tướng có một thư mục riêng trong `src/art`, gồm:

- `lobby_model`: toàn thân, nền trong suốt, đứng ở sảnh và các màn xem tướng. Tỉ lệ 3:4, chân sát mép dưới.
- `card_avatar`: ảnh vuông trên thẻ tướng. `card_avatar_awake` là ảnh thẻ khi đã tiến hóa.
- `ultimate_art`: tranh ngang 16:9 hiện lên khi tung tuyệt kỹ. Mặt nên nằm ở 36% chiều ngang, 44% chiều dọc.

Muốn dùng tranh của mình thì thả file `.png` hoặc `.jpg` cùng tên vào thư mục của tướng. Game ưu tiên file đó hơn bản `.webp` có sẵn.

Muốn vẽ lại bản `.webp`: chạy `node tools/luu-tranh.mjs`, chạy game, rồi mở `http://localhost:5180/tools/ve-tuong.html?save=1&ids=vanhac`. Bỏ `ids` thì vẽ lại tất cả.

## Thư mục trong `src`

- `progress`: các ải, phần thưởng, trang bị, cường hóa, tiến hóa và lưu tiến trình. `items.js` giữ món đồ, năm bộ trang bị, độ hiếm và giá. Thần binh có ô riêng, không chiếm chỗ của bộ ba món. `modes.js` là luật Săn Boss, Đấu Trường và Ủy Thác (số lượt, quà, hạng, giờ đi).
- `effects`: các trạng thái như Choáng, Cháy, Chậm.
- `combat`: luật chiến đấu, không dính tới hình ảnh.
- `audio`: nhạc nền và tiếng động, tạo bằng code nên không cần file nhạc.
- `animations`: `attacks.js` là đòn thường, `actives.js` là chiêu chủ động, `swarm.js` dựng đàn vật bay, `ultimates.js` là tuyệt kỹ, `spectacle.js` là bảng màu từng tướng và lớp hiệu ứng rực rỡ (trận pháp, cột sáng), `climax.js` là màn kết riêng của từng tuyệt kỹ, `godStage.js` là sân khấu và `godSkills.js`, `godTier2.js`, `godTier3.js` là cảnh diễn tuyệt kỹ của từng tướng ở bậc 1, 2, 3, `camera.js` là máy quay (zoom, khựng hình, sóng méo, chém lệch màn hình), `stars.js` là chòm sao, cung và bầy sói của Thiên Lang, `fx.js` là các mảnh dùng chung.
- Boss rồng chín đầu: số liệu ở `champions/boss.js`, hình ở `assets/bossArt.js`, cử động và chém đầu ở `components/BossView.js`, chiêu ở `animations/bossShow.js`, tiếng ở `audio/bossSounds.js`. Chữ Liên Sát và Trảm Thủ ở `components/banner.js`.
- `champions`: `champions.js` là dữ liệu tướng, `sects.js` là năm môn phái và đặc trưng của từng phái, `evolution.js` là mốc cấp, giá và sức mạnh từng bậc tiến hóa, `awakened.js` là tuyệt kỹ mới thay tuyệt kỹ cũ từ bậc 1, mỗi bậc một tên chiêu riêng, `relics.js` là thần binh riêng của từng tướng (hình ở `assets/relicArt.js`, cảnh phát động ở `animations/relicShow.js`).
- `components`: thẻ tướng, nút, khung, thanh người chơi.
- `scenes`: các màn hình.
- `assets`: hình vẽ, do `BootScene.js` nạp. `heroMen.js` và `heroWomen.js` vẽ từng tướng từ bộ phận trong `figure.js` (thân, tay chân, vạt áo, tóc bay), `face.js` (khuôn mặt) và `gear.js` (vũ khí); `artFiles.js` tìm tranh trong `src/art`, `heroArt.js` giữ hào quang, màu viền sáng (bảng `RIM`) và góc chụp ảnh đại diện (bảng `VIEW`), `evoArt.js` là đôi cánh và vòng sáng của tướng đã tiến hóa, `godArt.js` là vật khổng lồ trong tuyệt kỹ mới, `sceneArt.js` là hình lớn cho cảnh tuyệt kỹ và hào quang sau lưng tướng (cảnh dựng ở `animations/scenery.js`).
