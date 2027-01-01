# 是也不是

AI 主持的海龟汤推理游戏（Web 前端）。玩家看到一段反常的「汤面」，通过提问还原「汤底」，主持人只回答：是 / 不是 / 这不重要 / 是也不是。

纯静态页面：原生 HTML + CSS + JS，无框架、无构建、无外部字体。后端接口在 `/api/*`（多人房间另用 `/ws/*`），不在本仓库。

## 本地运行

```bash
python3 -m http.server 8000
# 打开 http://localhost:8000/
```

静态服务器没有后端：界面、本地题库和草稿箱可看，AI 问答、社区、多人房间、AI 生成题目会请求失败，属正常现象。

改了样式却看不到变化时，在开发者工具里注销 Service Worker 再刷新。图标等静态资源是缓存优先，替换同名文件后要升 `sw.js` 里的 `CACHE` 版本号。

## 文件

| 文件 | 说明 |
| --- | --- |
| `index.html` | 首页，含房间 / 社区 / 我的视图（`#/home` `#/room` `#/comm` `#/me`） |
| `game.html` | 单人推理 |
| `multiplayer.html` | 多人房间 |
| `community.html` / `play.html` | 社区 / 玩社区里的汤 |
| `create.html` / `works.html` | 创作题目 / 我的创作（草稿箱） |
| `profile.html` | 个人中心；不带 hash 访问会跳到 `index.html#/me` |
| `admin.html` `editor.html` `diag.html` | 内部工具页，未迁入 theme.css |
| `theme.css` | 设计系统：token 与通用组件 |
| `tabbar.css` | 底部导航、图标尺寸类 |
| `common.js` | `esc` `toast` `icoTag` `renderIcons` `ICON_MAP`、统计与心跳 |
| `icons/` | 线性图标 |
| `tools/check_hooks.py` | 钩子校验，基线为 `hooks_baseline.json` |

## theme.css

引入顺序固定：

```html
<link rel="stylesheet" href="theme.css">
<link rel="stylesheet" href="tabbar.css">
<style>/* 只写本页专属样式，不要重新定义 :root */</style>
```

### Token

| 类别 | 变量 |
| --- | --- |
| 金色 | `--gold` `--gold-light` `--gold-wash`（选中底色）`--gold-line`（强调边框）`--on-gold`（金底文字） |
| 文字 | `--ink` `--ink-dim` `--muted` `--muted-dim` |
| 表面 | `--bg-deep` `--bg` `--bg-card` `--bg-hover` `--bg-elevated` `--scrim` |
| 边框 | `--line` `--line-strong` |
| 语义色 | `--success` `--danger` `--warning` `--info` |
| 字体 | `--font-display`（标题、汤面）`--font-body` |
| 字号 | `--text-2xs` 到 `--text-3xl` |
| 间距 | `--space-1` 到 `--space-10` |
| 圆角 | `--radius-sm` `-md` `-lg` `-xl` `-full` |
| 点击目标 | `--tap`（44px）`--tap-sm`（40px） |
| 图标着色 | `--ico-gold` `--ico-green` `--ico-dim` `--ico-dark`，用于 `filter` |

阴影、动效、层级等其余变量见 `theme.css` 第 1 节。

### 组件

| 组件 | 类名 |
| --- | --- |
| 按钮 | `.btn` 加 `.btn-primary` / `.btn-ghost` / `.btn-danger` / `.btn-icon` / `.btn-block` |
| 卡片 | `.card`，可点时加 `.card-link` |
| 筛选项 | `.chip`，选中加 `.on` |
| 只读标签 | `.badge` 加 `.badge-gold` / `.badge-success` / `.badge-danger` |
| 输入 | `.input` `.select` |
| 弹窗 | `.modal-overlay`（`.show` 显示）内放 `.modal-box`；底部面板用 `.modal-overlay.is-sheet` 内放 `.sheet` |
| 其他 | `.divider` `.empty-state` `.notice` `.notice-danger` `.skeleton` `.toast` |

### 约定

- 金色只给可行动、当前态和重点，不做装饰。
- 层级靠表面明度区分，不靠发光和重阴影。
- 输入框字号不低于 16px，避免 iOS 聚焦时缩放。
- 375px 不得横向滚动，320px 不得破版。

### 图标

24×24，`fill="none"`，`stroke="#FFFFFF"`，`stroke-width="1.75"`，圆角端点。图标本身是白色，用 `filter:var(--ico-gold)` 等着色。

尺寸类：`.ico`（20px）`.ico-sm`（16px）`.ico-lg`（36px）`.ico-em`（随字号）。

数据层（头像、表情）仍存 emoji，显示时经 `ICON_MAP` 换成 SVG。界面上不要直接写 emoji 当图标。

## 改 UI 时的钩子约束

JS 直接依赖 HTML 里的钩子，改版时必须保留：

- `id`、`onclick` 等内联处理器、函数名、`/api/*` 路径：缺失即 FAIL。
- `class`：缺失只提示，但 JS 可能在用，删之前先搜索。可以在旧类名旁追加新类名。
- JS 模板字符串里拼出的 HTML 同样算钩子。

每次改完运行，必须 PASS：

```bash
python3 tools/check_hooks.py              # 全部页面
python3 tools/check_hooks.py play.html    # 单页
```

脚本只检查钩子是否存在，不检查行为，改完仍要在浏览器里走一遍流程。它也不检查 `admin.html`。

两个容易踩的坑：

- 用户输入和接口文本进 `innerHTML` 前必须 `esc()`。要同时换图标时写 `renderIcons(esc(text))`，顺序不能反。`toast()` 内部也用 `innerHTML`，传入外部文本前先 `esc()`。
- 不要在页面里写 `function toast(){}` 这类与 `common.js` 同名的全局函数，会覆盖公共实现。
