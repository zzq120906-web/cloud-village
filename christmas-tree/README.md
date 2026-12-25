# 圣诞树留言星球

独立项目目录：`christmas-tree/`。不覆盖本仓库根目录的「云上山村」项目。

## 当前功能
- 黑色星空背景、发光 2D 圣诞树与飘雪。
- 24 种装饰物，可添加、拖动、删除。
- 卡片编辑：文字、署名、颜色、触屏/鼠标绘画与签名。
- 点击卡片查看完整祝福与画作。
- 本机保存、分享链接、浏览树列表。
- Cloudflare Pages Functions + D1 多人同步 API；未配置 D1 时会退回本机保存。

## 部署在线多人功能
1. 在 Cloudflare D1 创建数据库，例如 `christmas-tree-db`。
2. 在 D1 控制台执行 `migrations/0001_init.sql`。
3. 在 Cloudflare Pages 项目设置中，将 Root directory 设为 `christmas-tree`。
4. 添加 D1 binding：变量名必须为 `DB`，绑定到刚创建的数据库。
5. 重新部署 Pages。之后通过 `/api/trees` 提供公开树列表、读取树和访客留言 API。

## 说明
目前留言不要求访客注册；树主人修改装饰需要浏览器保存的 owner key。公开留言接口建议上线前增加 Cloudflare Turnstile/速率限制与举报审核，防止垃圾留言。在线数据库配置完成前，保存仅写入当前浏览器。
