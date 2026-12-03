# 发布前核对

日期：2026-12-04。基线提交：`0b73454`。

- 本地测试：46 项，45 通过、0 失败、1 跳过。跳过项需要独立 PostgreSQL 测试库。
- 本地构建：`node scripts/build-makers.ts` 成功；静态产物包含新 CSS 与 `release.json`。
- 本地接口：身份核验任务返回 `chsi:missing`、`step-4` 及来源。CSS 按 text/css 返回。
- 预览入口：`http://127.0.0.1:4317/assistant`；三分钟路线：`/experience`。
- 视觉对照：`docs/preview/companion/` 下三份静态模板审阅页，不冒充浏览器截图。
- 浏览器、触屏与真实 OCR 图片未实测；没有操作屏幕。

本文件写于 Git 推送前，不能据此宣称已上线。两个历史 EdgeOne 域名的 `/api/health` 在本次检查中都返回 HTML，尚不能据此确认其 API 或部署状态。最终 Git 提交、推送与线上核对结果由本次交付回复另行列明。前端版本标记为 `companion-2026-12-04`；确认上线应同时核对 `/release.json`、`/companion.css` 和 `/api/ask` 的实际任务结果，不能仅凭首页能打开判断。
