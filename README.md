# 珈境指南

面向武汉大学港澳台学生的校园办事网站。游客可以浏览和搜索。注册并登录后，可以在学生互助区提问和回答。

## 打开网站

本机需要 Node.js 24.3 或更新版本。进入本目录后运行以下命令。本地运行使用 Node 内置的 TypeScript、HTTP 和 SQLite，无须安装 npm 依赖或另开数据库服务。

```powershell
node --env-file-if-exists=.env server.ts
```

浏览器打开 [本机首页](http://127.0.0.1:4280/)。本机预览默认只监听回环地址。关闭服务后再次启动，社区内容、编辑记录和会话继续使用同一个数据库。若地址已在运行，直接打开浏览器。需要换端口时设置 PORT。

## 可操作的体验路线

1. 在首页输入「學信網查不到學籍」或「沒有途徑3」，打开相关指南，查看核验途径、失败后的咨询渠道和公开出处。
2. 在 AI 助手问「学信网认证不了怎么办」，选择最接近自己情况的选项。未配置外部模型时，页面会标明正在检索本地资料。配置模型后，服务端只发送筛选出的已审资料，并验证模型提出的文内引用。
3. 在新生清单勾选任务，再刷新页面。完成状态保存在该浏览器。
4. 在学生互助中写下问题，注册或登录后回到草稿。另开一个独立浏览器会话，注册另一个账号作答，再回到第一个账号采纳回答。
5. 在办事指南中打开国情课学分替代及参考课表。用课程名、开课单位或「只看港澳台生专设课」筛选资料。学生材料所列示例与当期学院认定口径分别说明。

## 配置账号与模型

将 .env.example 复制成 .env 后填写所需配置，重启服务。秘密只保存在服务端。SQLite 通过 DATA_DIR 指定目录，默认位于 runtime。备份请使用 SQLite 在线备份工具或停止服务后复制数据库及对应日志文件。

| 功能 | 配置与验证 |
| --- | --- |
| 注册与登录 | 任选用户名、邮箱或手机号作为登录名，设置至少 15 个字符的密码。邮箱和手机号仅作登录标识。昵称在学生互助区公开显示。密码使用加盐 scrypt 哈希存储。 |
| 真实模型 | MODEL_ENDPOINT 填写兼容 chat/completions 的完整 HTTPS 地址，配套填写 MODEL_NAME 和 MODEL_API_KEY。需能输出所约定的 JSON。输入缺少条件时会追问，来源缺失、引用校验失败、超时或配额不足时显示资料检索。 |
| 管理员 | 站点负责人先注册并登录，访问同站的 `/api/bootstrap`，查看当前登录用户的 `user.id`。将 `ADMIN_USER_ID` 设为自己账号的数字 ID 并重启或重新部署，之后从页脚进入编辑后台。 |
| 发布配置 | 在目标主机上配置持久化磁盘、备份、HTTPS 反向代理、NODE_ENV=production、HOST 与 APP_ORIGIN。Secure 会话依赖 HTTPS。 |

从短信版本升级时，首次使用密码版的同学需要注册密码账号。数据库保留历史账号和帖子；历史帖子继续展示原昵称。

### 用 DeepSeek 联调 AI 办事助手

在项目目录复制 `.env.example` 为 `.env`。把下面三项填入 `.env`，密钥留在服务端。

```dotenv
MODEL_ENDPOINT=https://api.deepseek.com/chat/completions
MODEL_NAME=deepseek-flash
MODEL_API_KEY=填入你自己的API密钥
```

重启当前预览服务后，打开 [AI 助手](http://127.0.0.1:4280/assistant)。若现有预览仍在运行，也可以在项目目录执行 `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\open-guide.ps1 -Port 4281`，另开本地联调服务。用「登录后查不到武汉大学学籍」验证生成回答及定位出处。只出现资料链接时，请查看页面是否提示资料待核实或模型服务暂时不可用。通过 DeepSeek 官方地址调用时，网站关闭思考模式并要求 JSON 输出，便于校验引用与控制等待时间。[DeepSeek API 文档](https://api-docs.deepseek.com/zh-cn/)

### 控制付费问答用量

助手支持校园事务、日常学生生活和连续追问。例如，问「学信网为什么我没法注册」后，可以直接回复「证件类型不匹配」。只有发给模型的请求计入生成额度。站内检索、缓存命中、问候和站内澄清可以继续使用。每轮发给模型的提问各计一次，点击「新对话」会清空聊天内容。

- `MODEL_LIMIT_IP_DAILY=20` 每个来源 IP 每天最多发起 20 次模型生成，可以连续提问。
- `MODEL_LIMIT_SITE_DAILY=80` 所有访问者共用的每日上限。每日额度按北京时间凌晨重置。将此项设为 0 可以暂停付费生成。

额度与成功回答的 24 小时缓存保存在数据库，重启后仍然有效。模型输出上限为 550 个 token，输入只包含有限的上下文及相关资料。同一出口 IP（例如部分校园网）上的多人会共享 20 次额度。

## 部署到腾讯云轻量应用服务器或 CVM

这个运行方式使用常驻的 Node.js 24.3+ 进程和可持久化的 SQLite 磁盘。部署包可通过 SSH/SFTP 上传到腾讯云 Linux 服务器并解压。通过 EdgeOne Makers 直接托管请用下面的 GitHub 导入流程。

1. 在服务器安装 Node.js 24.3 或更新版本，将部署包解压到供应用用户使用的目录，进入该目录，用 `node -v` 核对版本。项目使用 Node 内置模块，无须运行 `npm install`。
2. 在该目录运行 `umask 077` 和 `cp -n .env.example .env`，再用文本编辑器编辑服务器上的 `.env`。填写下列变量，将 `APP_ORIGIN` 改为实际的 HTTPS 域名，末尾省略斜杠。DeepSeek 密钥只填写到服务端 `.env` 或服务器的私有环境变量。

   ```dotenv
   NODE_ENV=production
   HOST=127.0.0.1
   PORT=4280
   APP_ORIGIN=https://guide.example.com
   TRUST_LOOPBACK_PROXY=1
   MODEL_ENDPOINT=https://api.deepseek.com/chat/completions
   MODEL_NAME=deepseek-flash
   MODEL_API_KEY=在这里填写密钥
   MODEL_LIMIT_IP_DAILY=20
   MODEL_LIMIT_SITE_DAILY=80
   ```

3. 若 Nginx 直接面向访客，在对应站点的 HTTPS `server` 块内加入以下转发配置，申请并启用域名证书。`X-Real-IP` 必须由 Nginx 覆盖写入。Node 端口 4280 留在回环地址，外网访问走 HTTPS。如前面还有 CDN，需要先按该 CDN 的文档把可信客户端 IP 恢复为 `$remote_addr`。

   ```nginx
   location / {
       proxy_pass http://127.0.0.1:4280;
       proxy_set_header Host $host;
       proxy_set_header X-Real-IP $remote_addr;
   }
   ```

4. 在项目目录运行 `npm start`，确认网站能打开，`/assistant` 显示「模型已配置」。验证完成后，用 systemd 等进程管理器以同一目录和同一用户启动 `npm start`。将 `runtime/` 保留在持久化磁盘并纳入备份，后续更新时保留该目录及 `.env`。
5. 在助手输入「学信网为什么我没法注册」，再输入「证件类型不匹配」，检查回答能结合上文并打开引用。使用另一个独立浏览器会话验证注册、提问与回复。

## 部署到 EdgeOne Makers

从 Makers 的「导入 Git 仓库」选择 `linencheng1106/jiajing-guide`，使用 `main` 分支。请刷新仓库选择页以获取最新提交。项目名可以填 `jiajing-guide`。

| Makers 构建字段 | 值 |
| --- | --- |
| 框架预设 | `Other` |
| 根目录 | `./` |
| 输出目录 | `dist` |
| 构建命令 | `npm run build` |
| 安装命令 | `npm ci` |

`edgeone.json` 已包含上述命令、Node.js 构建版本和页面回退路由。静态文件从 `dist/` 提供，`cloud-functions/api/[[default]].ts` 负责 `/api/*`。请使用 Git 集成重新部署。 [Makers 构建指南](https://pages.edgeone.ai/zh/document/build-guide) · [Node.js 函数](https://pages.edgeone.ai/document/node-functions)

### 先上线图文指南

环境变量可以先留空，点击「开始部署」。部署完成后，打开首页、`/guides/chsi` 和 `/api/health`。如果健康检查显示 `"storage":"read-only"`，图文攻略、站内搜索、新生清单和助手的站内资料检索可以使用。此模式下暂不提供付费 AI 生成、登录、互助发帖和反馈提交。

### 启用 DeepSeek 和学生互助

1. 建好 PostgreSQL 数据库。如果用 Supabase，在项目的 **Connect** 菜单复制 **Transaction pooler** 连接串（端口 6543），用数据库密码替换模板中的密码并对 URL 中的特殊字符编码。应用在首次访问时创建自己的 `jiajing` schema 和数据表。连接使用 TLS 并校验证书。Supabase 共享连接池会自动使用内置的官方根证书，其他数据库如需专用 CA，可在 `MAKERS_DATABASE_CA` 中指定。默认初始化只导入仓库资料，本机 SQLite 的账号、发帖、反馈和后台编辑在本机保留。[Supabase 连接说明](https://supabase.com/docs/guides/database/connecting-to-postgres/serverless-drivers) · [Supabase 证书说明](https://supabase.com/docs/guides/platform/ssl-enforcement)
2. 在 Makers 项目「设置 → 环境管理」为需要启用的环境配置下列变量。数据库连接串与 DeepSeek 密钥只填入该控制台。提交配置后重新部署。[Makers 环境变量](https://pages.edgeone.ai/zh/document/build-guide)

   | 环境变量 | 值 |
   | --- | --- |
   | `MAKERS_DATABASE_URL` | PostgreSQL 连接串，建议使用兼容 IPv4 的事务池地址 |
   | `MODEL_ENDPOINT` | 可选，默认 `https://api.deepseek.com/chat/completions` |
   | `MODEL_NAME` | 可选，默认 `deepseek-flash` |
   | `MODEL_API_KEY` | 你的 DeepSeek 密钥 |
   | `MODEL_LIMIT_IP_DAILY` | 默认 `20` |
   | `MODEL_LIMIT_SITE_DAILY` | 默认 `80` |
   | `APP_ORIGIN` | 使用 Makers 默认域名时可以留空。若要限定到一个固定域名，填该站点完整 HTTPS 地址，末尾省略斜杠。 |

3. 重新部署后检查 `/api/health` 显示 `"storage":"postgresql"` 和 `"modelReady":true`。再用 `/assistant` 验证能生成含来源的答案。每 IP 和全站的额度使用同一 PostgreSQL 数据库累计。
4. PostgreSQL 连通后，`/api/health` 同时显示 `"authMode":"password"`。可从 `/login` 注册或登录，登录后在学生互助区提问和回答。

如数据库初始化失败，网站继续提供只读指南和搜索，`/api/health` 返回 `storageError`。`database-url` 对应连接串格式或密码占位符，`database-auth` 对应账号、密码或数据库权限，`database-tls` 对应证书校验，`database-permission` 对应数据表创建权限。Makers 运行日志中的 `Jiajing Makers setup failed` 记录错误代码，排查时只需分享该代码。

## 内容与维护

- data/manual-chsi.json 保存唯一的学信网图文教程。data/manual-services.json 与 data/manual-resources.json 按 Word 的章节、段落、表格和图片顺序保存其余手册。正文使用 blocks，检索使用对应 text。原图净化副本在 public/assets/manuals。旧学信网分支链接自动转到 /guides/chsi。
- data/content.json 收录补充指南、奖助和组织。data/events.json 收录活动。结构化内容按 slug 维护，source、state 等概念分别由 sources、status、verified、ai、published 字段承载。
- data/checklist.json 定义四个阶段的任务，slug 关联办理条目。表格条目可含 courseRows。公开办事流程图放在 public/assets。
- migrations/001.sql 定义 SQLite 结构。启动时自动建表、导入资料；经后台编辑的记录由数据库维护，后续启动保留编辑结果。源码种子更新会在重启后刷新未经后台修改的条目。
- 编辑后台支持发布、下架、改稿、修改来源、审核反馈和社区管理。下架后重新发起搜索或询问时，服务端使用新的发布状态。
- 用户提交的是社区经验。希望为 AI 收录的内容应由编辑核对、脱敏并整理为有来源的指南，填写最近复核日后再启用 ai。
- [九类资料的来源与编辑说明](docs/sources.md) · [赛事来源](docs/events-sources.md) · [照片许可与流程图](docs/images.md)

## 验收

从项目目录运行。接口测试在临时目录创建独立数据库并启动本地服务，结束时清理。模型测试使用固定响应验证来源处理。

```powershell
node --test tests/flows.test.ts
```

界面检查需要 Playwright 与 Chromium。可使用 Codex 桌面附带的 Playwright，或在测试环境提供相应依赖，将 BROWSER_BINARY 指向已安装的 Chromium 浏览器。运行后照片位于 docs/preview。当前预览及真实云服务的验证范围见 [验收记录](docs/acceptance.md)。

```powershell
node tests/browser-check.mjs
```



## 珈珈双游：排行榜与四十关

详见 [操作、计分、四十关解法与测试说明](docs/games-40-release.md)。正式排行榜需要当前站点账号和数据库，自动建立 `game_runs` 与 `game_records` 两张表。云端支持手机倾斜及一次赠送复活；像素冒险现在共四十关，旧存档保留为练习进度。

## 像素世界重制版

当前版本为 `pixel-remaster-2026-12-04`。重绘珈珈八状态造型与四章场景，重做二十五个动作关卡。参阅 [四十关布局与解法](docs/remaster/level-cards.md)、[画面与验收记录](docs/remaster/art-and-qa.md)、[关卡参考](docs/remaster/references.md)。新版排行榜规则与旧版历史成绩分别保存。

## 当前像素冒险：五十关操作陷阱版

当前规则 `pixel-50-troll-v3`。参阅 [版本与验收](docs/fifty/README.md)、[五十关剧透手册](docs/fifty/levels.md)、[用户点子逐项清单](docs/fifty/coverage.md)。四十关资料和成绩保留为历史。

## 五十关连环机关更新

当前规则 `pixel-50-combo-v4`。本次重排短场景、增加滚动长路线，复用顶头砖、塌板、移动板、突刺和落物，保留原特殊点子。见 [当前路线及组合](docs/combinations/levels.md) 与 [验收方式](docs/combinations/README.md)。旧版进度可练习续玩，旧成绩保留历史榜。

## 五十关完整巡检版

当前规则 `pixel-50-audit-v5`。[问题、修复与验证记录](docs/pixel-audit/README.md)包括复活点、史莱姆真实落脚、动态地刺、拖拽碰撞、手机牌子、镜头及背景等修复；旧版成绩继续保留。
