# 「是也不是」Web 端 UI 重做 · 预览站

> 海龟汤（情境推理）AI 推理游戏的 **UI 重做版**在线预览 —— 纯静态前端 + 演示用假数据。

**在线预览：** https://quuuuuuuuux.github.io/shiyeshibushi-preview/

---

## 这是什么

「是也不是」是一个海龟汤（情境推理）网页应用：给出一段反常的故事（汤面），用户通过「是 / 不是」式提问逐步还原真相。带 AI 主持人、每日一题、多人房间、社区作品、自建题库。

这个仓库是 **UI 重做版本的在线预览**：
- 前端完全来自 UI 重做分支（`ui/redesign`），原生 HTML + CSS + JS，**零构建、零框架、零依赖**
- 多了一个仅预览用的 `mock-api.js`：拦截 `/api/*` 返回演示数据，所以没有后端也能点着玩
- 正式代码仓库是私有的（`QuuuuuuuuX/shiyeshibushi`，PR #1）

---

## 页面一览（手机优先，建议 375–430px 宽度查看）

| 页面 | 文件 | 内容 |
|---|---|---|
| 首页 | index.html | 每日一汤、创作入口、搜索、筛选、题库网格、底部 tab 栏 |
| 单人推理 | game.html | 汤面、提问输入、AI 主持人回答（是 / 不是 / 是也不是 / 这不重要）、**可折叠线索栏**、揭晓汤底、复盘 |
| 多人房间 | multiplayer.html | 公开房间大厅、创建/加入房间、房间内轮转提问、计时、投票、结算 |
| 社区 | community.html | 作品/帖子列表、发帖、点赞、举报 |
| 创作 | create.html | 分步表单：汤面 → 汤底 → 线索 → 基本信息，支持 AI 补全命题 |
| 玩汤 | play.html | 打开别人分享的题面提问、猜汤底、看真相 |
| 我的 | profile.html | 资料卡、统计（已通关 / S 级 / 连续打卡）、菜单 |
| 我的创作 | works.html | 草稿箱 |

新访客第一次进站会被引导进「新手教学关」（约 1 分钟），这是原有逻辑。

---

## 这次 UI 重做改了什么

- **新增全站共享设计系统 `theme.css`**：色彩（暗色 + 金 #d0901e 基调）、字阶、间距、圆角、阴影、动效 token；组件（card / chip / button / input / sheet / modal / badge / toast / empty-state 等）。
- **重做 8 个页面的视觉层**：统一的「深夜推理沙龙」气质 —— 暗色、克制、层次清晰、中文衬线标题 + 系统无衬线正文。
- **去掉了外部字体 CDN**（原 fonts.loli.net 的 Noto Serif SC），改系统字体栈。
- **补了 26 个图标**（22 个头像/状态 + 4 个 mood 图标），全站图标用本地 SVG，不再用 emoji 当图标。
- **微信 JSSDK 改自托管**：`vendor/jweixin-1.6.0.js`，去掉最后一个外部 CDN。
- **单人页线索区上线**：原本 `renderClues()` 存在但页面没有容器，线索一直不显示；现在是汤面下方可折叠的「线索」卡，随提问解锁。
- **修了几个显示层 bug**：猜汤底结果把 `<img>` 当文本、创作页生成失败按钮不恢复、玩汤页 toast 空实现、提问失败「…」气泡残留等。
- `sw.js` 缓存升 v13，补全预缓存并更新离线页配色。
- 改 UI 的过程用 `tools/check_hooks.py` + `hooks_baseline.json` 对着基线核对：**所有 id / onclick / api 路径 / 函数名一个没少，JS 逻辑没改**。

**适配验证**：8 个页面 × 6 种宽度（320 / 360 / 375 / 390 / 414 / 430）共 48 组，`scrollWidth === innerWidth` 全过、无横向溢出、无文字裁切；滚到底时底部导航不遮挡内容。

---

## 怎么试

直接打开 https://quuuuuuuuux.github.io/shiyeshibushi-preview/ ，用手机或浏览器开发者工具切到手机宽度。

> ⚠️ 预览站是 **演示数据**：
> - 每日一汤、社区帖子、房间大厅、AI 主持人回答（固定「是」+ 提示）都来自 `mock-api.js`
> - 发帖 / 点赞 / 进房间 等写操作不会真的保存
> - 真实效果以线上版 + 后端为准

---

## 本地跑

```bash
# 方式一：静态预览（无接口，页面照样能看）
python3 -m http.server 8901

# 方式二：带 mock 接口（预览站的完整演示体验需要这个）
# 把仓库丢进任意静态服务器即可 —— mock-api.js 已在页面里自动接管 /api/*
```

打开 `http://127.0.0.1:8901/index.html`。

---

## 目录结构

```
index.html / game.html / multiplayer.html / community.html
create.html / play.html / profile.html / works.html   # 8 个页面（页面内联样式 + 脚本）
theme.css        # 全站设计系统（token + 组件）
tabbar.css       # 底部 tab 栏 + 图标工具类
common.js        # toast / esc / ICON_MAP / 埋点 / 玩家 uid
cheat.js         # 隐藏调试功能（无可见入口）
mock-api.js      # ⚠ 仅预览站：拦截 /api/* 返回演示数据
soups.js / soup_examples.js   # 题库数据 / 示例问答
icons/*.svg      # 76 个本地图标
vendor/jweixin-1.6.0.js       # 微信 JSSDK（自托管）
sw.js / manifest.json         # PWA + 离线缓存
tools/check_hooks.py, hooks_baseline.json   # 改 UI 时的钩子校验
```

---

## 反馈

UI 问题、体验建议直接找海钺，或在预览群里截图说～
