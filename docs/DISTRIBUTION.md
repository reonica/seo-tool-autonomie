# Repository, phân phối và giấy phép — đề xuất

## Repository

Đã chốt và tạo repo công cụ riêng **`seo-tool-autonomie`** theo quyền người dùng cấp ngày 29/11/2026; tên sản phẩm vẫn **SeoNomie**. Repository website sẽ tách biệt khi xây website. Public source đã được người dùng chấp nhận; private workspace và runtime không được đưa lên repo.

Core và extensions chung repo trong MVP để contract, migration và release thay đổi cùng nhau. Thư viện skill dùng chung có thể ở repo hiện có và được tham chiếu bằng source + commit pin sau khi license đủ. Không cần Git submodule cho người dùng mới; adapter external trong workspace riêng dùng path + checksum, bản phân phối có thể vendor module đủ điều kiện kèm notice hoặc cài bản pin rõ ràng.

Public/private là lựa chọn visibility riêng. Public phù hợp mục tiêu chia sẻ; lý do tách repo là phạm vi sản phẩm, CI, issue, versioning và dependency lifecycle, không phải bắt buộc giữ mã bí mật. Đổi visibility thư viện skill không tự giải quyết việc phân phối runtime và dữ liệu riêng.

## Ranh giới phân phối

| Được đưa vào source/release khi đủ quyền | Giữ trong private workspace |
|---|---|
| Core, contract, workflow generic, neutral fixtures | Profiles thực, CMS URL/account mapping riêng, credentials |
| Extension source có provenance và license | Database jobs/content/media, logs, bài nháp, ảnh cá nhân |
| Skill generic đã tách website/brand/private sources | Skill có thông tin thương hiệu, tài liệu hoặc tác giả riêng |
| Installation/demo/docs không dùng dữ liệu khách thật | Báo cáo khảo sát có absolute paths và thông tin dự án của chủ sở hữu |

`.gitignore` là lớp tiện ích, không phải cơ chế chống rò rỉ đầy đủ: file đã tracked hoặc force-add vẫn có thể vào Git. Release phải dùng allowlist, secret scan và kiểm nội dung thực tế. Discovery không tạo license hoặc public repo. Sau khi kế hoạch được duyệt, người dùng đã cho phép tạo repo riêng; giấy phép phân phối cuối vẫn chưa được chọn.

## Các phương án license cần người dùng chọn

| Phương án | Phù hợp nếu muốn | Điểm cần cân nhắc |
|---|---|---|
| MIT | Chia sẻ rộng, cho phép thương mại và sửa đổi với điều kiện đơn giản | Giữ copyright/license notice; kiểm nguồn đầu vào. [Văn bản MIT](https://opensource.org/license/mit) |
| Apache-2.0 | Chia sẻ rộng với điều khoản patent rõ hơn | Thực hiện notice và nghĩa vụ khi phân phối/sửa đổi theo văn bản. [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0) |
| GPL | Muốn bảo đảm bản phân phối phái sinh tương ứng tiếp tục chia sẻ source theo copyleft | Chốt phiên bản, phạm vi derivative/linking và obligations theo mô hình phân phối. [GPLv3](https://www.gnu.org/licenses/gpl-3.0.html) |
| Source-available | Cho xem source nhưng muốn hạn chế một số quyền thương mại/cạnh tranh | Phải viết điều kiện cụ thể; không mặc nhiên là open source; quyền của dependencies vẫn giữ |
| Proprietary commercial | Giữ quyền phân phối, thu phí license/sản phẩm | Cần điều khoản sản phẩm và chuỗi quyền sở hữu; không thay license của thành phần bên thứ ba |
| Dual licensing | Cung cấp lựa chọn cộng đồng và thương mại | Chỉ có thể cấp các quyền mình sở hữu/được phép cấp; contributor terms và license tương thích cần rà trước phát hành |

Chưa chọn một phương án cuối. MIT/Apache là hai ứng viên dễ cân nhắc cho core dùng chung; quyết định phụ thuộc mô hình thương mại và quyền của nguồn được tái dùng. Repo public không tự cấp mọi quyền tái phân phối; giấy phép lưu trong một thư mục khác không tự được suy rộng sang toàn bộ skill.

## License review trước đóng gói

Lập component register: source URL/path, upstream commit/hash, copyright holder/claim, license file và phạm vi, thay đổi của mình, notices cần giữ, quyết định include/external/exclude. Dependencies phải kiểm bản pin + transitive/native binaries, không chỉ trường `license` của package trực tiếp. Skill có metadata MIT nhưng thiếu LICENSE/attribution cần đối chiếu upstream và phần tùy biến.

Nếu muốn một phần extensions thương mại, giữ interface module rõ ràng và kiểm license của mọi nguồn liên quan; chỉ tách folder không tự giải quyết compatibility. Xuất bản qua GitHub repo và đóng gói plugin Codex là hai kênh khác nhau; plugin packaging nếu cần chỉ thiết kế sau functional MVP, không ép ngay vào core.
