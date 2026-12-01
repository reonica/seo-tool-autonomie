# Chọn vị trí lưu ảnh trước khi tải lên

Đây là quy ước cho workflow media của SeoNomie. M1 chưa có trình quản lý thư viện hoặc upload media tự động; cấu trúc dưới đây có thể áp dụng cho pilot bằng file và manifest.

## 1. Chọn thư mục khi thiết lập workspace

Người sử dụng chọn các vị trí sau trước khi nhập ảnh và chuẩn bị bộ ảnh tải lên:

| Vị trí | Chứa gì | Phạm vi |
|---|---|---|
| `sharedLibraryRoot` | Bản gốc, bản theo kích thước và hồ sơ nguồn của ảnh được phép dùng chung | Ngoài repository và gói cài SeoNomie; có thể dùng chéo các dự án theo giấy phép |
| `projectLibraryRoot` | Bản gốc và hồ sơ ảnh chỉ được phép dùng trong một dự án | Do người dùng chọn trong vùng dữ liệu của dự án; ngoài thư mục public nếu chứa dữ liệu riêng |
| `articleAssetsRoot` | Các file ảnh đã chọn cho bài, thường trong `assets/images/articles/<slug>/` | Trong dự án website, sẵn để chuyển lên CMS/hosting sau duyệt |
| `remoteMediaTarget` | Đích thư viện CMS hoặc thư mục ảnh trên hosting | Được xác nhận riêng ở bước chuẩn bị upload |

Ba đường dẫn local có vai trò khác nhau. Người dùng có thể chọn thư mục cha chung, nhưng bản gốc và hồ sơ riêng phải tách khỏi các file website sẽ phục vụ. Không dùng thư mục cài tool làm thư viện ảnh mặc định. Cấu hình đường dẫn theo máy nằm trong private workspace ngoài gói phân phối; không hard-code vào core hoặc source public.

Nếu muốn gọn thư mục, có thể đặt **các file JSON cấu hình riêng** tại `<tool>/private-workspace/config/`, được Git bỏ qua và loại khỏi gói sản phẩm. Đây là tùy chọn cho cấu hình nhỏ, không chuyển thư viện ảnh vào bộ cài. Đóng gói theo allowlist, không zip/mirror toàn thư mục làm việc cùng dữ liệu private.

Ví dụ trung tính: thư viện chung ở `<workspace>/shared-media-library/`, ảnh riêng ở `<project-data>/media-library/`, bộ ảnh bài ở `<website>/assets/images/articles/<slug>/`.

## 1.1. Bốn nguồn ảnh

Đây là thiết kế đã chọn; các connector chưa được triển khai. Mọi nguồn đều có thể đưa metadata vào cùng catalog, thay vì tạo bốn thư viện tách biệt.

| Nguồn | Cách đưa vào thư viện | Cách dùng trên website |
|---|---|---|
| Ảnh trên mạng có quyền sử dụng phù hợp | Lưu trang nguồn, URL file, tác giả và điều kiện dùng/ghi nguồn | Tham chiếu URL đã kiểm nếu nguồn cho phép nhúng; hoặc nhập bản được phép tải vào thư viện |
| Pinterest của người dùng | Nhận profile/board/Pin hoặc URL file; lưu nguồn và căn cứ quyền của ảnh được chọn | URL file ảnh tải được có thể dùng trực tiếp; trang profile/Pin không phải URL ảnh. Không tự coi mọi ảnh được lưu trên board là ảnh do chủ tài khoản chụp |
| Shared drive/thư mục dùng chung | Index phần thư mục được chỉ định; giữ file ID/path, phiên bản và phạm vi dự án | File private/link xem hoặc tải tạm dùng làm nguồn nhập; chỉ nhúng trực tiếp nếu có URL ảnh phù hợp đã kiểm từ website đích |
| Apple Photos qua connector | Index phần thư viện/album được cấp quyền và lập catalog tìm kiếm bằng nội dung | Tìm trong catalog trước, xuất bản ảnh được chọn khi cần; không dùng định danh Photos như URL public |

“Có bản quyền” được hiểu ở đây là **có quyền sử dụng cho mục đích và dự án đang làm**. Hồ sơ quyền được gắn với asset, không suy ra từ nền tảng chứa ảnh. Shared drive chưa xác định nhà cung cấp sẽ được cấu hình khi nối nguồn, không mặc định là Google Drive.

Nguồn cá nhân đã index/được chỉ định được tìm trước; nguồn mạng bổ sung khi còn thiếu ảnh đúng ngữ cảnh. Cấu hình có thể đổi thứ tự theo từng dự án. Link iCloud/album tạm cũng đi qua bước nhập nguồn này, không thành một nơi phục vụ ảnh lâu dài riêng.

## 1.2. AI media library: index lần đầu, dùng lại nhiều lần

Library là **catalog chung cùng bộ tìm kiếm và bản xem trước**, không phải một bản sao bắt buộc của toàn bộ Photos/drive. Bản gốc tiếp tục ở nguồn; chỉ tải/xuất file cần thiết vào thư viện đã chọn. Catalog và bản xem trước ở vùng dữ liệu riêng ngoài bộ cài.

1. Lần đầu: kiểm kê phạm vi được cấp quyền, lưu ID nguồn, phiên bản/ngày sửa, kích thước, orientation và trạng thái file local/iCloud-only. Tạo bản xem trước và nhận diện trùng khi có dữ liệu phù hợp; không tải toàn bộ ảnh gốc trên cloud chỉ để lập danh mục.
2. Bổ sung nhãn/chủ đề, mô tả ngắn và chỉ mục tìm kiếm ngữ nghĩa theo backend AI sẽ chọn ở spike. Phân biệt metadata gốc, nhãn AI đề xuất và thông tin người dùng xác nhận. Không coi suy đoán địa điểm/di sản là bằng chứng lịch sử.
3. Dùng lại catalog cho bài blog, trang sản phẩm, mạng xã hội hoặc tài liệu; mỗi lần dùng lưu website/mục đích, crop, alt, credit và URL riêng. Không gắn từ khóa của một bài cố định vào metadata gốc.
4. Các lần sau chỉ đồng bộ ảnh mới/sửa/xóa hoặc thay quyền. Lưu checkpoint để tiếp tục nếu gián đoạn; khi model/chỉ mục đổi chỉ tái phân tích phần cần thiết. “Quét một lần” là lần khởi tạo, không phải bỏ cập nhật mãi mãi.
5. Ảnh mất quyền hoặc không còn ở nguồn được đánh dấu unavailable. Không tự xóa bản đã xuất cho bài hoặc phá URL bài đang dùng. Ghi nhận lịch sử dùng ảnh để tránh lặp ảnh quá nhiều và bảo toàn các bản đang phục vụ.

Mỗi asset cần source ID/version, trạng thái truy cập, quyền/phạm vi dùng, metadata, nhãn AI có phiên bản, bản xem trước và các usage. Hash SHA-256 được ghi khi đã có bytes; không bịa hash cho ảnh chưa tải. Ảnh giống/gần giống từ nhiều nguồn có thể liên kết trong catalog nhưng vẫn giữ provenance và quyền riêng của từng bản.

Phân lớp: core giữ contract asset/catalog/usage; extensions cung cấp bốn source adapter, xử lý ảnh và tìm kiếm AI; private workspace giữ cấu hình và dữ liệu người dùng. Photos helper, model tìm ảnh và cơ chế đồng bộ sẽ được quyết định, thử trên phạm vi nhỏ sau bài đầu tiên; hiện chưa có AI media library hoạt động. Không gửi cả thư viện lên dịch vụ AI như một tác dụng phụ của index; backend local/remote và dữ liệu xử lý phải được chọn rõ khi triển khai.

### Google Photos, Google Drive và iCloud

- Google Photos là nguồn chọn/nhập ảnh, khác kho file Google Drive. Không dùng album Photos để chứa profile JSON, evidence ledger, checkpoint hoặc database. Kho dữ liệu workflow cần backend lưu file/trạng thái phù hợp và quyền riêng được cấu hình.
- Google Photos Library API đã thu hẹp quyền truy cập vào nội dung do app tạo; chọn ảnh từ thư viện cá nhân dùng Picker API với thao tác của người dùng. Không thiết kế connector như một crawler được phép quét tự động mọi ảnh cũ sau một lần OAuth. Xem [thay đổi API](https://developers.google.com/photos/support/updates).
- URL `baseUrl` do Photos API trả về thường hoạt động 60 phút; Picker còn cần header OAuth. Đây là nguồn tải/nhập ảnh được chọn, không phải URL public lâu dài để nhúng vào bài. Không suy mọi URL lấy từ giao diện album có đúng cùng thời hạn. Xem [cách truy cập media](https://developers.google.com/photos/library/guides/access-media-items).
- Album Google Photos có thể chia sẻ qua link và chủ album quản lý việc bật/tắt chia sẻ. Điều này không tự chứng minh app có API liệt kê ảnh hoặc link file ảnh nhúng bền vững. Xem [quản lý chia sẻ album](https://support.google.com/photos/answer/6280921).
- Với iCloud, phân biệt album tạm thời và Shared Album thông thường. Mốc 30 ngày áp dụng cho Temporary Shared Albums/iCloud Links tương ứng; không áp cho mọi Shared Album. Album/link cụ thể đã kiểm ghi ngày hết hạn thì cần nhập ảnh trước hạn. Xem [album tạm thời](https://support.apple.com/en-gb/127875) và [Shared Albums](https://support.apple.com/en-gb/124160).

Hướng cloud đề xuất: chọn ảnh từ Photos/Pinterest/nguồn được phép → nhập các ảnh cần dùng vào thư viện online riêng → index và tái sử dụng → phục vụ qua hosting hoặc URL ngoài đã kiểm. Google Drive là một lựa chọn cho thư viện online, chưa được coi đã kết nối hoặc người dùng đã chọn chỉ vì họ có Google Photos. Không cần đổi toàn bộ thư viện cá nhân để thử một bài.

## 2. Bản gốc và phạm vi tái sử dụng

- Khi nguồn local/Apple Photos đã được cấu hình và cấp quyền, ưu tiên tìm ảnh phù hợp trong các nguồn đó trước khi tìm nguồn ngoài. Ghi riêng `NOT_SEARCHED` khi chưa được truy cập; chỉ ghi không có ảnh phù hợp sau khi đã tìm thật. Nguồn ngoài ở pilot có thể là phương án tạm, không chứng minh thư viện cá nhân không có ảnh.
- Hiện có thể xuất ảnh được chọn từ Photos vào thư viện local đã cấu hình. Ảnh chỉ nằm trên iCloud cần tải về trước khi xử lý. Truy cập trực tiếp album/thư viện cần Apple Photos connector và quyền của macOS; M1 chưa có connector này. Không đọc/sửa database Photos hoặc hứa đã tìm iCloud chỉ từ việc biết đường dẫn thư viện.
- Thư viện chung giữ một bản gốc theo SHA-256, hồ sơ `asset.json` và bằng chứng nguồn/giấy phép. File giống hệt chỉ cần một bản gốc; ảnh có sửa/cắt hoặc metadata khác có thể có hash khác và cần kiểm tra quan hệ phiên bản.
- Mỗi asset có phạm vi `shared` hoặc `project:<id>`. Chỉ tái sử dụng chéo khi quyền sử dụng cho phép; việc file có thể đọc được không tự cấp quyền dùng ở dự án khác.
- Ảnh riêng của dự án được lưu ở `projectLibraryRoot`; chỉ đưa sang thư viện chung khi đã có căn cứ quyền sử dụng và quyết định mở rộng phạm vi.
- Bản gốc được giữ nguyên. Bản theo kích thước/định dạng lưu riêng, có hash và ghi các thay đổi. Không ghi đè một phiên bản đang được bài đã đăng sử dụng.

## 3. Thông tin ảnh và thông tin sử dụng

Hồ sơ asset lưu nguồn, tác giả, giấy phép, phạm vi sử dụng, hash, kích thước và các bản theo định dạng. Hồ sơ từng bài lưu `assetId`, vai trò thumb/body, alt, caption, credit, vị trí chèn và đường dẫn file dự kiến tải lên. Alt và caption phụ thuộc ngữ cảnh bài, không dùng một alt chung cho mọi website.

Alt là văn bản thuần, mô tả ảnh và chứa từ khóa khi phù hợp. Không chèn `**`, thẻ HTML hoặc danh sách từ khóa vào thuộc tính alt. Giữ credit và liên kết giấy phép theo điều kiện của từng ảnh.

Tên file, alt và chú thích hiển thị đều dùng từ khóa hoặc cụm ngắn đúng ngữ cảnh, mỗi mục tối đa 8 từ; tên file ASCII tách bằng dấu nối, không tính phần mở rộng khi đếm. Alt có dấu và là văn bản thuần. Gắn link nguồn ảnh trực tiếp trên tên ngắn trong caption; không tự tạo thêm trang credit công khai cho mỗi bài. Giữ tác giả, giấy phép và lịch sử xử lý đầy đủ trong hồ sơ asset và metadata phù hợp với giấy phép. Không đưa các thông tin đó thành đoạn caption dài. Link nguồn ảnh được tính vào giới hạn outbound chung của bài.

## 4. Chuẩn bị bộ ảnh và tải lên

1. Đọc cấu hình đã chọn; nếu thiếu đường dẫn thì yêu cầu người dùng chọn. Kiểm tra đường dẫn có tồn tại, có quyền ghi và quan hệ với web root. Không suy ra quyền upload từ quyền lưu local.
2. Chọn tối đa **3 ảnh cho một bài: 1 thumbnail và 2 ảnh nội dung**. Thumbnail chỉ hiển thị một lần khi template dùng làm ảnh đầu bài.
   - Thumbnail: **khung 16:9**; 1.440 × 810 px là kích thước tham khảo, không phải điều kiện đầu vào. Chọn khung cắt phù hợp, không phóng file nhỏ để ép đủ pixel và giữ bản gốc riêng. Với URL ảnh ngoài, có thể giữ nguyên file và dùng khung CSS 16:9/cover; ghi rõ đó là cắt khi hiển thị. Với bản local, tạo derivative khi cần và ghi thay đổi vào credit/manifest.
   - Ảnh nội dung: hiển thị `width: 100%; height: auto; max-height: none` trong vùng nội dung; giữ tỷ lệ gốc, không ép vào khung chiều cao cố định hoặc cắt bằng `object-fit: cover`.
   - Chế độ managed-copy chuẩn bị WebP đã nén khi đích hỗ trợ. Chế độ external-reference có thể giữ URL JPEG/PNG/WebP đã được kiểm tra, không buộc tải hoặc đổi đuôi. Kiểm tra bộ nén/chuyển đổi sẵn có trước khi làm thêm; phân biệt nhận upload WebP với thực sự nén/chuyển đổi. Không đổi phần mở rộng mà giữ nguyên dữ liệu.
3. Kiểm tra quyền sử dụng, khung hình, nội dung ảnh, alt/caption và dung lượng; lưu manifest dùng ảnh của bài.
4. Với managed-copy, đặt bản dùng cho bài vào `articleAssetsRoot`. Nếu ảnh xuất phát từ thư viện chung, chỉ tạo bản cần dùng cho bài; giữ bản gốc tại thư viện chung. Với external-reference, lưu URL/metadata và vị trí hiển thị trong manifest, không bắt tạo file local.
5. Trước upload hoặc gắn URL, hiển thị cho người dùng thư mục thư viện, tối đa 3 asset (file hoặc URL), đích server/CMS và thông tin ghi đè nếu có. Chỉ tiến hành trong phạm vi quyền xuất bản đã được cấp.
6. Ghi receipt sau upload: asset/version → URL trả về, hash và trạng thái. Chỉ thay đường dẫn local trong bài khi có URL thật; không dựng URL để báo đã upload.

Receipt/hash ở pilot là hồ sơ local, chưa có tính bất biến của operation ledger runtime. Upload/resume/reconcile tự động cần được triển khai và kiểm thử ở milestone media/delivery.

### 4.1. Bước kiểm bắt buộc trước và sau CMS

1. Trước nhập/upload: kiểm từng asset thumb/body về tên file, alt và caption. Mỗi mục tối đa 8 từ, đúng chủ thể và bối cảnh; không suy địa điểm/văn hóa từ từ khóa cần chèn. Review ngữ nghĩa riêng, bộ đếm không chứng minh ảnh đúng nội dung.
2. Caption chỉ là tên/cụm ngắn; gắn trực tiếp link tới nguồn ảnh. Kiểm trang nguồn và điều kiện ghi nhận tác giả/giấy phép; giữ thông tin cần thiết trong hồ sơ và metadata đã được sanitizer bảo toàn. Không tự tạo route credit riêng hoặc đưa metadata kỹ thuật thành đoạn dưới ảnh. Tính link ảnh trong tổng outbound, không dùng trang phụ để lách giới hạn.
3. Chạy preflight Markdown với giới hạn filename/alt/caption trước bàn giao. Caption trong tập cú pháp được hỗ trợ là đoạn in nghiêng ngay sau một ảnh standalone; HTML và cách ghi khác cần review riêng.
4. Sau upload: ghi URL server thật, tên gốc và mapping. Nếu CMS tự đổi tên, ghi rõ khác biệt và khả năng giữ tên của adapter; không báo tên server đã đạt yêu cầu ngữ nghĩa chỉ vì tên nguồn đạt.
5. Sau lưu: mở lại đúng record từ danh sách; kiểm title/SEO, số ảnh, URL, alt, caption, credit và trạng thái draft. Xem preview để kiểm thumbnail 16:9, body rộng 100%/cao tự nhiên, bảng rộng 100%, font/heading theo website. CMS có thể bỏ class/style dù bản HTML local hợp lệ; chỉ dùng điểm móc và CSS đã kiểm qua cả UI lẫn sanitizer server.
6. Ghi receipt và các khác biệt còn tồn tại; cập nhật đúng phiên bản local từ yêu cầu người dùng. Chưa kiểm render hoặc còn lỗi thì chưa kết luận media đã hoàn tất; không tự publish để kiểm thử.

## 5. Đóng gói sản phẩm

Gói SeoNomie chỉ chứa mã nguồn, schema, template cấu hình trung tính và hướng dẫn. Loại thư viện ảnh thật, ảnh của dự án, catalog riêng, cấu hình đường dẫn cá nhân, credentials, SQLite và pilot ra khỏi gói. Không sao chép dữ liệu người dùng vào bộ cài để minh họa; chỉ dùng fixture có quyền phân phối rõ ràng.

Thư viện và file website tiếp tục thuộc người dùng khi thay phiên bản tool. Di chuyển đường dẫn bằng bước đối chiếu hash rồi cập nhật cấu hình; không xóa bản duy nhất trước khi xác minh bản ở nơi mới.
