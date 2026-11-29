# GitHub backup và URL website là hai việc riêng

Git repository lưu mã và lịch sử. Hosting chỉ phục vụ file nằm trong web root hoặc build artifact đã được deploy, tùy cấu hình server. Vì vậy một folder có trong repo không mặc nhiên trở thành URL.

Ví dụ tách hai repository:

```text
seo-tool-autonomie/          # công cụ SeoNomie; source backup
  core-engine/
  extensions/
  .agents/skills/

website-repository/         # source website độc lập
  public/                   # chỉ phần này được hosting phục vụ trong ví dụ
    index.html
    assets/
  src/
  docs/

<private-runtime>/          # nằm ngoài cả hai repo
  state/seonomie.sqlite
  backups/
```

`https://example.com/assets/...` có thể tồn tại khi `public/` được deploy. `website-repository/src/` hoặc `seo-tool-autonomie/core-engine/` không trở thành URL trong cấu hình ví dụ này.

Nếu cách deploy đang dùng là upload **toàn bộ repo vào web root**, các folder được upload có thể bị truy cập trực tiếp hoặc được server xử lý. Khi ấy cần đổi bước deploy sang allowlist/build output phù hợp, không chỉ thêm `.gitignore`. Không thể kết luận cấu hình website đang chạy từ tên repository; cần kiểm workflow deploy và hosting thực tế.

GitHub Pages cũng cho chọn publishing source hoặc dùng Actions để xuất artifact; không phải luôn lấy mọi folder của repo. [GitHub: configuring a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

Repo công cụ `seo-tool-autonomie` và repo website riêng có thể cùng tồn tại. Website dùng profile/connector của công cụ, không phải nhúng toàn bộ engine vào public directory. Repo public chỉ chứa source generic; runtime/profile riêng vẫn ở ngoài Git. Workflow CI trong repo công cụ chỉ build/test, không deploy website.
